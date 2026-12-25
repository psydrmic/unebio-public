package com.unebio.app.ui.screens.webview

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.util.Log
import android.webkit.ConsoleMessage
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateListOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberUpdatedState
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import com.unebio.app.BuildConfig
import org.json.JSONTokener

private val webBaseUrl: String
    get() = BuildConfig.API_BASE_URL.removeSuffix("api/")

private val webHost: String
    get() = Uri.parse(webBaseUrl).host.orEmpty()

// Sur l'appareil de test, cette WebView calcule à 0 (ou trop petit) la
// hauteur des éléments basés sur les unités de hauteur de viewport CSS
// (h-screen, h-svh, h-dvh, min-h-screen, h-[80vh], etc.), même quand la
// classe correcte est bien appliquée — un bug propre à cette WebView, pas
// à une unité CSS en particulier. On contourne ça en forçant la hauteur en
// pixels via JS, avec window.innerHeight (fiable) comme référence.
// [class*="vh"] attrape les valeurs arbitraires (h-[80vh]) et les classes
// svh/dvh ; [class*="screen"] attrape séparément h-screen/min-h-screen
// (le mot "screen" ne contient pas "vh"). Le pourcentage exact est extrait
// du nom de classe quand possible (ex. h-[80vh] -> 80% de
// window.innerHeight), sinon 100% par défaut. Les deux conteneurs clés du
// composant Sidebar du site (barre latérale + zone de contenu) sont en
// plus forcés explicitement, car forcer la hauteur du wrapper parent ne
// déclenche pas toujours un recalcul correct de la disposition flexible
// (flex-1) de ses enfants sur cette WebView.
private const val HEIGHT_FIX_JS = """
    (function () {
        document.querySelectorAll('[class*="vh"], [class*="screen"]').forEach(function (el) {
            if (el.getBoundingClientRect().height !== 0) return;
            var cls = typeof el.className === 'string' ? el.className : '';
            var match = cls.match(/(\d+(?:\.\d+)?)(?:s|d|l)?vh/);
            var pct = match ? parseFloat(match[1]) : 100;
            el.style.setProperty('height', (window.innerHeight * pct / 100) + 'px', 'important');
        });
        document.querySelectorAll(
            '[data-slot="sidebar-wrapper"], [data-slot="sidebar-inset"]'
        ).forEach(function (el) {
            el.style.setProperty('height', window.innerHeight + 'px', 'important');
        });
    })();
"""

private const val CURRENT_URL_JS = "window.location.href;"

/**
 * Affiche une page du vrai site (unebio.com) dans une WebView. Toute
 * navigation qui reste sur le même domaine (liens internes du site) se
 * fait dans la WebView elle-même ; un lien externe s'ouvre dans le
 * navigateur système. Le cookie de session est partagé automatiquement
 * (par CookieManager) avec toutes les autres WebView de l'app — une seule
 * connexion suffit pour tout l'app.
 *
 * Les erreurs (HTTP, réseau, JS) sont affichées directement à l'écran en
 * plus de logcat — utile pour déboguer sans avoir besoin d'USB/DevTools.
 */
@SuppressLint("SetJavaScriptEnabled")
@Composable
fun WebPageScreen(path: String, onNavigateAway: ((String) -> Unit)? = null) {
    val context = LocalContext.current
    var isLoading by remember { mutableStateOf(true) }
    var canGoBack by remember { mutableStateOf(false) }
    var webViewRef by remember { mutableStateOf<WebView?>(null) }
    val onNavigateAwayState = rememberUpdatedState(onNavigateAway)
    val diagnostics = remember { mutableStateListOf<String>() }
    var filePathCallback by remember { mutableStateOf<ValueCallback<Array<Uri>>?>(null) }

    // Une WebView ne gère pas nativement <input type="file"> : sans ça,
    // les boutons d'envoi d'image/fichier du site ne font rien au clic. Le
    // résultat du sélecteur de fichiers natif est relayé à la WebView via
    // le ValueCallback fourni par onShowFileChooser.
    val fileChooserLauncher = rememberLauncherForActivityResult(
        ActivityResultContracts.StartActivityForResult(),
    ) { result ->
        val callback = filePathCallback
        filePathCallback = null
        val data = result.data
        val uris = if (result.resultCode == Activity.RESULT_OK) {
            val clipData = data?.clipData
            when {
                clipData != null -> Array(clipData.itemCount) { i -> clipData.getItemAt(i).uri }
                data?.data != null -> arrayOf(data.data!!)
                else -> null
            }
        } else {
            null
        }
        callback?.onReceiveValue(uris)
    }

    BackHandler(enabled = canGoBack) { webViewRef?.goBack() }

    Box(modifier = Modifier.fillMaxSize()) {
        AndroidView(
            modifier = Modifier.fillMaxSize(),
            factory = { ctx ->
                WebView(ctx).apply {
                    settings.javaScriptEnabled = true
                    settings.domStorageEnabled = true
                    // La page "vidéo live" démarre la lecture depuis un
                    // IntersectionObserver (JS), pas un clic direct — sans
                    // ça, la politique d'autoplay par défaut de la WebView
                    // bloque silencieusement toute lecture non déclenchée
                    // par un geste utilisateur.
                    settings.mediaPlaybackRequiresUserGesture = false
                    webViewClient = object : WebViewClient() {
                        override fun onPageFinished(view: WebView, url: String?) {
                            isLoading = false
                            canGoBack = view.canGoBack()
                            onNavigateAwayState.value?.invoke(url.orEmpty())
                            view.evaluateJavascript(HEIGHT_FIX_JS, null)
                        }

                        override fun shouldOverrideUrlLoading(
                            view: WebView,
                            request: WebResourceRequest,
                        ): Boolean {
                            val url = request.url
                            if (url.host == webHost) return false

                            context.startActivity(Intent(Intent.ACTION_VIEW, url))
                            return true
                        }

                        override fun onReceivedError(
                            view: WebView,
                            request: WebResourceRequest,
                            error: WebResourceError,
                        ) {
                            if (request.isForMainFrame) {
                                val message = "Erreur de chargement ${request.url} : ${error.description}"
                                Log.e("UneBioWebView", message)
                                diagnostics.add(message)
                            }
                        }

                        override fun onReceivedHttpError(
                            view: WebView,
                            request: WebResourceRequest,
                            errorResponse: WebResourceResponse,
                        ) {
                            if (request.isForMainFrame) {
                                val message = "Erreur HTTP ${errorResponse.statusCode} sur ${request.url}"
                                Log.e("UneBioWebView", message)
                                diagnostics.add(message)
                            }
                        }
                    }
                    webChromeClient = object : WebChromeClient() {
                        override fun onConsoleMessage(message: ConsoleMessage): Boolean {
                            Log.d(
                                "UneBioWebView",
                                "Console JS [${message.messageLevel()}] ${message.message()} " +
                                    "(${message.sourceId()}:${message.lineNumber()})",
                            )
                            if (message.messageLevel() == ConsoleMessage.MessageLevel.ERROR) {
                                diagnostics.add(
                                    "JS: ${message.message()} (ligne ${message.lineNumber()})",
                                )
                            }
                            return true
                        }

                        override fun onShowFileChooser(
                            view: WebView,
                            callback: ValueCallback<Array<Uri>>,
                            fileChooserParams: FileChooserParams,
                        ): Boolean {
                            filePathCallback = callback
                            return try {
                                fileChooserLauncher.launch(fileChooserParams.createIntent())
                                true
                            } catch (e: Exception) {
                                filePathCallback = null
                                false
                            }
                        }
                    }
                    val webView = this
                    webViewRef = webView
                    loadUrl(webBaseUrl + path)

                    // Le site peut naviguer côté client (Inertia.js) sans
                    // rechargement complet de page, auquel cas onPageFinished
                    // ne se redéclenche jamais et on ne détecte ni le
                    // changement d'URL réel ni la réussite de la connexion.
                    // On vérifie l'URL réelle toutes les secondes,
                    // indépendamment des évènements de chargement de page, et
                    // on relaie tout changement détecté ainsi via le même
                    // callback qu'utilise onPageFinished.
                    var lastKnownUrl = webBaseUrl + path
                    val poll = object : Runnable {
                        override fun run() {
                            webView.evaluateJavascript(CURRENT_URL_JS) { result ->
                                try {
                                    // evaluateJavascript renvoie sa valeur encodée
                                    // en JSON : pour une chaîne, "result" est donc
                                    // entre guillemets (ex. "\"https://...\"").
                                    val currentUrl = JSONTokener(result).nextValue() as String
                                    if (currentUrl != lastKnownUrl) {
                                        lastKnownUrl = currentUrl
                                        onNavigateAwayState.value?.invoke(currentUrl)
                                    }
                                } catch (_: Exception) {
                                    // Ignoré : résultat inattendu d'evaluateJavascript.
                                }
                            }
                            webView.evaluateJavascript(HEIGHT_FIX_JS, null)
                            webView.postDelayed(this, 1000)
                        }
                    }
                    webView.postDelayed(poll, 1000)
                }
            },
        )

        if (isLoading) {
            CircularProgressIndicator(modifier = Modifier.align(Alignment.Center))
        }

        if (diagnostics.isNotEmpty()) {
            Column(
                modifier = Modifier
                    .align(Alignment.BottomCenter)
                    .fillMaxWidth()
                    .background(Color(0xCC1A1A1A))
                    .verticalScroll(rememberScrollState())
                    .padding(12.dp),
            ) {
                diagnostics.forEach { message ->
                    Text(
                        message,
                        color = Color.White,
                        style = MaterialTheme.typography.bodySmall,
                        modifier = Modifier.padding(vertical = 2.dp),
                    )
                }
            }
        }
    }
}
