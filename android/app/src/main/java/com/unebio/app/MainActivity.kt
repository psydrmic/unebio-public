package com.unebio.app

import android.Manifest
import android.content.pm.PackageManager
import android.os.Build
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import androidx.core.content.ContextCompat
import com.unebio.app.ui.navigation.UneBioNavGraph
import com.unebio.app.ui.theme.UneBioTheme
import com.unebio.app.util.WebSession

class MainActivity : ComponentActivity() {
    private val notificationPermissionLauncher =
        registerForActivityResult(ActivityResultContracts.RequestPermission()) {}

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        WebSession.clearCacheIfNewVersion(this)
        requestNotificationPermissionIfNeeded()

        setContent {
            UneBioTheme {
                Surface(modifier = Modifier.fillMaxSize()) {
                    UneBioNavGraph()
                }
            }
        }
    }

    // Depuis Android 13 (API 33), afficher une notification nécessite une
    // permission demandée explicitement à l'utilisateur, sinon le système
    // bloque silencieusement toute notification de l'app.
    private fun requestNotificationPermissionIfNeeded() {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) return

        val granted = ContextCompat.checkSelfPermission(
            this,
            Manifest.permission.POST_NOTIFICATIONS,
        ) == PackageManager.PERMISSION_GRANTED

        if (!granted) {
            notificationPermissionLauncher.launch(Manifest.permission.POST_NOTIFICATIONS)
        }
    }
}
