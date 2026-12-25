package com.unebio.app.ui.screens.webview

import androidx.compose.runtime.Composable

/**
 * Chemins où l'app considère que l'utilisateur n'est pas encore pleinement
 * authentifié : tant que la WebView reste sur l'une de ces pages, on ne
 * bascule pas vers le reste de l'app. Le serveur redirige lui-même vers
 * /complete-profile, /email/verify, etc. une fois connecté mais pas encore
 * prêt — ces pages-là ne sont PAS dans cette liste, donc l'app bascule
 * quand même dessus (elles s'affichent normalement dans l'onglet Accueil).
 */
private val authGatePaths = listOf("/login", "/register", "/two-factor-challenge", "/passkeys")

private fun isAuthGate(url: String): Boolean = authGatePaths.any { url.contains(it) }

@Composable
fun LoginWebViewScreen(onAuthenticated: () -> Unit) {
    WebPageScreen(
        path = "login",
        onNavigateAway = { url -> if (!isAuthGate(url)) onAuthenticated() },
    )
}
