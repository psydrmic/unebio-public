package com.unebio.app.ui.screens.more

import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.ListItem
import androidx.compose.material3.Scaffold
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp

private data class MoreLink(val title: String, val subtitle: String, val onClick: () -> Unit)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun MoreScreen(
    onViewProfile: () -> Unit,
    onOpenOnlineUsers: () -> Unit,
    onOpenNearbyPeople: () -> Unit,
    onOpenNewMembers: () -> Unit,
    onOpenSingles: () -> Unit,
    onOpenGroupFeed: () -> Unit,
    onOpenGroups: () -> Unit,
    onOpenEvents: () -> Unit,
    onOpenClassifiedAds: () -> Unit,
    onOpenVideos: () -> Unit,
    onOpenLive: () -> Unit,
    onOpenVillageNews: () -> Unit,
    onOpenDiscoveries: () -> Unit,
    onOpenClimat: () -> Unit,
    onLogout: () -> Unit,
) {
    val links = listOf(
        MoreLink("Mon profil", "Voir et modifier ma bio", onViewProfile),
        MoreLink("Personnes en ligne", "Voir qui est connecté en ce moment", onOpenOnlineUsers),
        MoreLink("Personnes à proximité", "Découvrir les membres près de chez toi", onOpenNearbyPeople),
        MoreLink("Nouveaux membres", "Voir les derniers membres inscrits", onOpenNewMembers),
        MoreLink("Singles", "Découvrir les membres célibataires de ta région", onOpenSingles),
        MoreLink("Feed groupe", "Suivre l'actualité de tes groupes", onOpenGroupFeed),
        MoreLink("Groupes", "Créer et suivre des groupes/pages thématiques", onOpenGroups),
        MoreLink("Événements", "Organiser et participer à des événements locaux", onOpenEvents),
        MoreLink("Petites annonces", "Publier et consulter des annonces de ta ville", onOpenClassifiedAds),
        MoreLink("Vidéos", "Partager et regarder des vidéos des membres", onOpenVideos),
        MoreLink("Live", "Regarder les vidéos en direct façon stories", onOpenLive),
        MoreLink("Actualités de village", "Suivre les nouvelles locales de ta ville", onOpenVillageNews),
        MoreLink("Découvertes", "Partager tes bonnes adresses et découvertes locales", onOpenDiscoveries),
        MoreLink("Climat", "Le tableau de bord climatique", onOpenClimat),
    )

    Scaffold(topBar = { TopAppBar(title = { Text("Plus") }) }) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(padding)
                .verticalScroll(rememberScrollState()),
        ) {
            links.forEach { link ->
                ListItem(
                    headlineContent = { Text(link.title) },
                    supportingContent = { Text(link.subtitle) },
                    modifier = Modifier.clickable(onClick = link.onClick),
                )
                HorizontalDivider()
            }

            TextButton(
                onClick = onLogout,
                modifier = Modifier.fillMaxWidth().padding(16.dp),
            ) {
                Text("Se déconnecter")
            }
        }
    }
}
