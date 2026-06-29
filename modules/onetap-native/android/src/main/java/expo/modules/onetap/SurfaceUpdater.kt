package expo.modules.onetap

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.os.Build
import android.view.View
import android.widget.RemoteViews

object SurfaceUpdater {
  const val ACTION_LOG = "com.onetap.tracker.LOG_CIGARETTE"
  const val ACTION_OPEN = "com.onetap.tracker.OPEN_APP"
  const val ACTION_DATA_CHANGED = "com.onetap.tracker.DATA_CHANGED"
  private const val CHANNEL_ID = "onetap_counter"
  private const val NOTIFICATION_ID = 7101

  private fun actionIntent(context: Context, action: String, requestCode: Int): PendingIntent {
    val intent = Intent(context, OneTapActionReceiver::class.java).setAction(action)
    return PendingIntent.getBroadcast(context, requestCode, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  private fun openIntent(context: Context): PendingIntent {
    val intent = context.packageManager.getLaunchIntentForPackage(context.packageName) ?: Intent()
    return PendingIntent.getActivity(context, 7302, intent, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
  }

  fun updateAll(context: Context) {
    val manager = AppWidgetManager.getInstance(context)
    val component = ComponentName(context, OneTapWidgetProvider::class.java)
    manager.getAppWidgetIds(component).forEach { updateWidget(context, manager, it) }
    updateNotification(context)
  }

  fun updateWidget(context: Context, manager: AppWidgetManager, id: Int) {
    val summary = OneTapDatabase.summary(context)
    val views = RemoteViews(context.packageName, R.layout.widget_onetap)
    if (!summary.initialized || !summary.widgetEnabled) {
      views.setTextViewText(R.id.widget_count, if (summary.initialized) "—" else "Set up")
      views.setTextViewText(R.id.widget_label, if (summary.initialized) "Widget paused" else "Open OneTap")
      views.setViewVisibility(R.id.widget_details, View.GONE)
      views.setOnClickPendingIntent(R.id.widget_add, actionIntent(context, ACTION_OPEN, 7202))
    } else {
      views.setTextViewText(R.id.widget_count, summary.todayCount.toString())
      views.setTextViewText(R.id.widget_label, "cigarettes today")
      views.setTextViewText(R.id.widget_saved, OneTapDatabase.money(summary.savedToday, summary.currency))
      views.setTextViewText(R.id.widget_streak, "${summary.currentStreak}d streak")
      views.setViewVisibility(R.id.widget_details, View.VISIBLE)
      val minWidth = manager.getAppWidgetOptions(id).getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH)
      views.setViewVisibility(R.id.widget_streak, if (minWidth < 220) View.GONE else View.VISIBLE)
      views.setOnClickPendingIntent(R.id.widget_add, actionIntent(context, ACTION_LOG, 7201))
      views.setOnClickPendingIntent(R.id.widget_root, openIntent(context))
    }
    manager.updateAppWidget(id, views)
  }

  private fun updateNotification(context: Context) {
    val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
    val summary = OneTapDatabase.summary(context)
    if (!summary.initialized || !summary.notificationsEnabled) {
      manager.cancel(NOTIFICATION_ID)
      return
    }
    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
      manager.createNotificationChannel(NotificationChannel(CHANNEL_ID, "OneTap counter", NotificationManager.IMPORTANCE_LOW).apply {
        description = "Persistent one-tap cigarette counter"
        setShowBadge(false)
      })
    }
    val content = RemoteViews(context.packageName, R.layout.notification_onetap).apply {
      setTextViewText(R.id.notify_today, "Today: ${summary.todayCount}")
      setTextViewText(R.id.notify_saved, "Saved ${OneTapDatabase.money(summary.savedToday, summary.currency)}")
      setTextViewText(R.id.notify_streak, "${summary.currentStreak}d streak")
      setOnClickPendingIntent(R.id.notify_add, actionIntent(context, ACTION_LOG, 7102))
    }
    val builder = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) Notification.Builder(context, CHANNEL_ID) else Notification.Builder(context)
    val notification = builder
      .setSmallIcon(R.drawable.ic_stat_onetap)
      .setContentTitle("OneTap · Today ${summary.todayCount}")
      .setContentText("Saved ${OneTapDatabase.money(summary.savedToday, summary.currency)} · ${summary.currentStreak}d streak")
      .setCustomContentView(content)
      .setCustomBigContentView(content)
      .setContentIntent(openIntent(context))
      .addAction(Notification.Action.Builder(null, "Log cigarette", actionIntent(context, ACTION_LOG, 7102)).build())
      .setOngoing(true).setOnlyAlertOnce(true).setSound(null).setCategory(Notification.CATEGORY_SERVICE)
      .build()
    manager.notify(NOTIFICATION_ID, notification)
  }

  fun cancelNotification(context: Context) {
    (context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager).cancel(NOTIFICATION_ID)
  }
}
