package com.unebio.app

import android.app.Application
import com.unebio.app.util.WebSession

class UneBioApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        WebSession.setup()
    }
}
