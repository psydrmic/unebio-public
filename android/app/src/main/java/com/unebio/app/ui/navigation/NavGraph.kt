package com.unebio.app.ui.navigation

import androidx.compose.foundation.layout.padding
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.style.TextOverflow
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.currentBackStackEntryAsState
import androidx.navigation.compose.rememberNavController
import com.unebio.app.ui.screens.more.MoreScreen
import com.unebio.app.ui.screens.webview.LoginWebViewScreen
import com.unebio.app.ui.screens.webview.WebPageScreen
import com.unebio.app.util.WebSession

@Composable
fun UneBioNavGraph() {
    val navController = rememberNavController()
    val backStackEntry by navController.currentBackStackEntryAsState()
    val currentRoute = backStackEntry?.destination?.route

    fun goToTopLevel(route: String) {
        navController.navigate(route) {
            popUpTo(Routes.FEED) { inclusive = route == Routes.FEED }
            launchSingleTop = true
        }
    }

    Scaffold(
        bottomBar = {
            if (currentRoute != null && currentRoute != Routes.LOGIN) {
                NavigationBar {
                    bottomTabs.forEach { tab ->
                        val isMoreTabForSubPage = tab.route == Routes.MORE &&
                            currentRoute !in bottomTabs.map { it.route }
                        NavigationBarItem(
                            selected = currentRoute == tab.route || isMoreTabForSubPage,
                            onClick = { goToTopLevel(tab.route) },
                            icon = { Icon(tab.icon, contentDescription = tab.label) },
                            label = {
                                Text(
                                    tab.label,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis,
                                    style = MaterialTheme.typography.labelSmall,
                                )
                            },
                        )
                    }
                }
            }
        },
    ) { padding ->
        NavHost(
            navController = navController,
            startDestination = Routes.LOGIN,
            modifier = Modifier.padding(padding),
        ) {
            composable(Routes.LOGIN) {
                LoginWebViewScreen(
                    onAuthenticated = {
                        // Peut se déclencher plus d'une fois (chaîne de
                        // redirection serveur) — launchSingleTop évite
                        // d'empiler plusieurs instances de l'écran Accueil
                        // (chacune avec sa propre WebView) au-dessus l'une
                        // de l'autre.
                        navController.navigate(Routes.FEED) {
                            popUpTo(Routes.LOGIN) { inclusive = true }
                            launchSingleTop = true
                        }
                    },
                )
            }

            bottomTabs.filter { it.route != Routes.MORE }.forEach { tab ->
                composable(tab.route) { WebPageScreen(path = webPathByRoute.getValue(tab.route)) }
            }

            composable(Routes.MORE) {
                MoreScreen(
                    onViewProfile = { navController.navigate(Routes.MY_BIO) },
                    onOpenOnlineUsers = { navController.navigate(Routes.ONLINE_USERS) },
                    onOpenNearbyPeople = { navController.navigate(Routes.NEARBY_PEOPLE) },
                    onOpenNewMembers = { navController.navigate(Routes.NEW_MEMBERS) },
                    onOpenSingles = { navController.navigate(Routes.SINGLES) },
                    onOpenGroupFeed = { navController.navigate(Routes.GROUP_FEED) },
                    onOpenGroups = { navController.navigate(Routes.GROUPS) },
                    onOpenEvents = { navController.navigate(Routes.EVENTS) },
                    onOpenClassifiedAds = { navController.navigate(Routes.CLASSIFIED_ADS) },
                    onOpenVideos = { navController.navigate(Routes.VIDEOS) },
                    onOpenLive = { navController.navigate(Routes.LIVE) },
                    onOpenVillageNews = { navController.navigate(Routes.VILLAGE_NEWS) },
                    onOpenDiscoveries = { navController.navigate(Routes.DISCOVERIES) },
                    onOpenClimat = { navController.navigate(Routes.CLIMAT) },
                    onLogout = {
                        WebSession.clear()
                        navController.navigate(Routes.LOGIN) { popUpTo(0) { inclusive = true } }
                    },
                )
            }

            listOf(
                Routes.MY_BIO, Routes.SINGLES, Routes.GROUPS, Routes.EVENTS,
                Routes.CLASSIFIED_ADS, Routes.VIDEOS, Routes.VILLAGE_NEWS,
                Routes.DISCOVERIES, Routes.CLIMAT, Routes.ONLINE_USERS,
                Routes.NEARBY_PEOPLE, Routes.NEW_MEMBERS, Routes.GROUP_FEED,
                Routes.LIVE,
            ).forEach { route ->
                composable(route) { WebPageScreen(path = webPathByRoute.getValue(route)) }
            }
        }
    }
}
