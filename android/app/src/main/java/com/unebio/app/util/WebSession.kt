package com.unebio.app.util

import android.content.Context
import android.webkit.CookieManager
import android.webkit.WebView
import com.unebio.app.BuildConfig

private const val PREFS_NAME = "web_session"
private const val KEY_LAST_CACHE_CLEAR_VERSION = "last_cache_clear_version"

/**
 * Toute l'authentification de l'app passe par le cookie de session du
 * vrai site (voir LoginWebViewScreen) — CookieManager le partage
 * automatiquement entre toutes les WebView de l'app, donc une seule
 * connexion suffit partout. Ce petit objet centralise juste la mise en
 * place au démarrage et le nettoyage à la déconnexion.
 */
object WebSession {
    fun setup() {
        CookieManager.getInstance().setAcceptCookie(true)

        // Permet d'inspecter les WebView de l'app depuis chrome://inspect
        // sur un PC (USB + débogage USB activé) — uniquement en debug.
        if (BuildConfig.DEBUG) {
            WebView.setWebContentsDebuggingEnabled(true)
        }
    }

    // Le cache HTTP de la WebView peut garder une page périmée
    // indéfiniment sans jamais la revérifier auprès du serveur. On le vide
    // une seule fois par mise à jour de l'app (pas à chaque démarrage, pour
    // ne pas pénaliser les performances) afin qu'une nouvelle version ne
    // reste jamais bloquée derrière un vieux cache. Appelé depuis
    // MainActivity (pas Application.onCreate()) : créer une WebView avant
    // qu'une Activity/fenêtre existe peut planter sur certains appareils.
    fun clearCacheIfNewVersion(context: Context) {
        val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
        val lastClearVersion = prefs.getLong(KEY_LAST_CACHE_CLEAR_VERSION, -1L)
        val currentVersion = BuildConfig.VERSION_CODE.toLong()
        if (lastClearVersion != currentVersion) {
            WebView(context).apply {
                clearCache(true)
                destroy()
            }
            prefs.edit().putLong(KEY_LAST_CACHE_CLEAR_VERSION, currentVersion).apply()
        }
    }

    fun clear() {
        val cookieManager = CookieManager.getInstance()
        cookieManager.removeAllCookies(null)
        cookieManager.flush()
    }
}
