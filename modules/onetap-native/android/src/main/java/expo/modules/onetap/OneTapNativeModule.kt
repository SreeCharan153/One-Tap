package expo.modules.onetap

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.os.Build
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class OneTapNativeModule : Module() {
  override fun definition() = ModuleDefinition {
    Name("OneTapNative")

    AsyncFunction("syncSurfaces") {
      val context = appContext.reactContext ?: throw IllegalStateException("Android context unavailable")
      SurfaceUpdater.updateAll(context)
    }

    AsyncFunction("cancelNotification") {
      val context = appContext.reactContext ?: throw IllegalStateException("Android context unavailable")
      SurfaceUpdater.cancelNotification(context)
    }

    AsyncFunction("requestPinWidget") {
      val context = appContext.reactContext ?: throw IllegalStateException("Android context unavailable")
      if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return@AsyncFunction false
      val manager = context.getSystemService(AppWidgetManager::class.java)
      if (!manager.isRequestPinAppWidgetSupported) return@AsyncFunction false
      manager.requestPinAppWidget(ComponentName(context, OneTapWidgetProvider::class.java), null, null)
    }
  }
}
