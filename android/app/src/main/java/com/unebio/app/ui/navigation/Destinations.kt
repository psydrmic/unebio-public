package com.unebio.app.ui.navigation

import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Chat
import androidx.compose.material.icons.filled.Home
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.People
import androidx.compose.ui.graphics.vector.ImageVector

/**
 * Chaque route (sauf LOGIN et MORE) correspond directement à une page du
 * vrai site, chargée dans une WebView (voir WebPageScreen) — la
 * navigation interne au site (cliquer sur une ville, un groupe, une
 * conversation précise...) se fait dans la WebView elle-même, pas via des
 * routes natives séparées.
 */
object Routes {
    const val LOGIN = "login"

    const val FEED = "feed"
    const val RELATIONS = "relations"
    const val CONVERSATIONS = "conversations"
    const val NOTIFICATIONS = "notifications"
    const val MORE = "more"

    const val MY_BIO = "bio"
    const val SINGLES = "singles"
    const val GROUPS = "groups"
    const val EVENTS = "events"
    const val CLASSIFIED_ADS = "classified_ads"
    const val VIDEOS = "videos"
    const val VILLAGE_NEWS = "village_news"
    const val DISCOVERIES = "discoveries"
    const val CLIMAT = "climat"
    const val ONLINE_USERS = "online_users"
    const val NEARBY_PEOPLE = "nearby_people"
    const val NEW_MEMBERS = "new_members"
    const val GROUP_FEED = "group_feed"
    const val LIVE = "live"
}

/** Chemin réel sur unebio.com pour chaque route WebView. */
val webPathByRoute: Map<String, String> = mapOf(
    Routes.FEED to "dashboard",
    Routes.RELATIONS to "relations",
    Routes.CONVERSATIONS to "conversations",
    Routes.NOTIFICATIONS to "mes-notifications",
    Routes.MY_BIO to "bio",
    Routes.SINGLES to "singles",
    Routes.GROUPS to "groupes/creer",
    Routes.EVENTS to "evenements",
    Routes.CLASSIFIED_ADS to "classified-ads",
    Routes.VIDEOS to "videos",
    Routes.VILLAGE_NEWS to "village-news",
    Routes.DISCOVERIES to "discoveries",
    Routes.CLIMAT to "climat",
    Routes.ONLINE_USERS to "personnes-en-ligne",
    Routes.NEARBY_PEOPLE to "voisins",
    Routes.NEW_MEMBERS to "new-members",
    Routes.GROUP_FEED to "feed-groupe",
    Routes.LIVE to "live",
)

data class BottomTab(val route: String, val label: String, val icon: ImageVector)

val bottomTabs = listOf(
    BottomTab(Routes.FEED, "Accueil", Icons.Filled.Home),
    BottomTab(Routes.RELATIONS, "Relations", Icons.Filled.People),
    BottomTab(Routes.CONVERSATIONS, "Messages", Icons.Filled.Chat),
    BottomTab(Routes.NOTIFICATIONS, "Alertes", Icons.Filled.Notifications),
    BottomTab(Routes.MORE, "Plus", Icons.Filled.MoreHoriz),
)
