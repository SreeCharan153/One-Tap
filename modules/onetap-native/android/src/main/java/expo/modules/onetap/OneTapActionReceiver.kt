package expo.modules.onetap

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class OneTapActionReceiver : BroadcastReceiver() {
  override fun onReceive(context: Context, intent: Intent) {
    if (intent.action == SurfaceUpdater.ACTION_LOG && OneTapDatabase.log(context)) {
      SurfaceUpdater.updateAll(context)
      context.sendBroadcast(Intent(SurfaceUpdater.ACTION_DATA_CHANGED).setPackage(context.packageName))
    } else if (intent.action == SurfaceUpdater.ACTION_OPEN) {
      context.packageManager.getLaunchIntentForPackage(context.packageName)?.let {
        it.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
        context.startActivity(it)
      }
    }
  }
}
