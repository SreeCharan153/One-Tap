package expo.modules.onetap

import android.content.Context
import android.database.sqlite.SQLiteDatabase
import java.io.File
import java.text.NumberFormat
import java.text.SimpleDateFormat
import java.util.Calendar
import java.util.Currency
import java.util.Date
import java.util.Locale
import java.util.UUID

data class OneTapSummary(
  val initialized: Boolean = false,
  val notificationsEnabled: Boolean = false,
  val widgetEnabled: Boolean = true,
  val todayCount: Int = 0,
  val savedToday: Double = 0.0,
  val currentStreak: Int = 0,
  val currency: String = "USD",
  val dailyGoal: Int = 0,
)

object OneTapDatabase {
  private val dateFormat = SimpleDateFormat("yyyy-MM-dd", Locale.US)
  private val timeFormat = SimpleDateFormat("HH:mm", Locale.US)

  private fun databaseFile(context: Context): File = File(context.filesDir, "SQLite/onetap.db")

  private fun open(context: Context): SQLiteDatabase? {
    val file = databaseFile(context)
    if (!file.exists()) return null
    return SQLiteDatabase.openDatabase(file.path, null, SQLiteDatabase.OPEN_READWRITE)
  }

  fun log(context: Context): Boolean {
    val db = open(context) ?: return false
    return try {
      db.beginTransaction()
      var price = 0.0
      var initialized = false
      db.rawQuery("SELECT unit_price FROM settings WHERE id = 1", null).use { cursor ->
        if (cursor.moveToFirst()) { price = cursor.getDouble(0); initialized = true }
      }
      if (!initialized) return false
      val now = Date()
      val date = synchronized(dateFormat) { dateFormat.format(now) }
      val time = synchronized(timeFormat) { timeFormat.format(now) }
      var count = 0
      db.rawQuery("SELECT COUNT(*) FROM cigarette_logs WHERE date = ?", arrayOf(date)).use { cursor ->
        if (cursor.moveToFirst()) count = cursor.getInt(0)
      }
      db.execSQL(
        "INSERT INTO cigarette_logs (id, timestamp, date, time, price, daily_count) VALUES (?, ?, ?, ?, ?, ?)",
        arrayOf(UUID.randomUUID().toString(), now.time, date, time, price, count + 1),
      )
      db.setTransactionSuccessful()
      true
    } finally {
      if (db.inTransaction()) db.endTransaction()
      db.close()
    }
  }

  fun summary(context: Context): OneTapSummary {
    val db = open(context) ?: return OneTapSummary()
    try {
      var baseline = 0
      var unitPrice = 0.0
      var currency = "USD"
      var goal = 0
      var onboarding = ""
      var notificationEnabled = false
      var widgetEnabled = true
      db.rawQuery(
        "SELECT daily_baseline, unit_price, currency, daily_goal, onboarding_date, notification_enabled, widget_enabled FROM settings WHERE id = 1",
        null,
      ).use { cursor ->
        if (!cursor.moveToFirst()) return OneTapSummary()
        baseline = cursor.getInt(0); unitPrice = cursor.getDouble(1); currency = cursor.getString(2)
        goal = cursor.getInt(3); onboarding = cursor.getString(4)
        notificationEnabled = cursor.getInt(5) == 1; widgetEnabled = cursor.getInt(6) == 1
      }
      val today = synchronized(dateFormat) { dateFormat.format(Date()) }
      val counts = mutableMapOf<String, Int>()
      db.rawQuery("SELECT date, COUNT(*) FROM cigarette_logs WHERE date >= ? GROUP BY date", arrayOf(onboarding)).use { cursor ->
        while (cursor.moveToNext()) counts[cursor.getString(0)] = cursor.getInt(1)
      }
      val todayCount = counts[today] ?: 0
      var streak = 0
      val calendar = Calendar.getInstance()
      while (true) {
        val day = synchronized(dateFormat) { dateFormat.format(calendar.time) }
        if (day < onboarding || (counts[day] ?: 0) > goal) break
        streak += 1
        calendar.add(Calendar.DAY_OF_YEAR, -1)
      }
      return OneTapSummary(
        initialized = true,
        notificationsEnabled = notificationEnabled,
        widgetEnabled = widgetEnabled,
        todayCount = todayCount,
        savedToday = maxOf(0, baseline - todayCount) * unitPrice,
        currentStreak = streak,
        currency = currency,
        dailyGoal = goal,
      )
    } finally { db.close() }
  }

  fun money(amount: Double, code: String): String = try {
    NumberFormat.getCurrencyInstance().apply { currency = Currency.getInstance(code); maximumFractionDigits = 2 }.format(amount)
  } catch (_: Exception) { "$code ${"%.2f".format(amount)}" }
}
