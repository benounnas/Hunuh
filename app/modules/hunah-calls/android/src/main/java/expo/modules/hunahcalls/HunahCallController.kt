package expo.modules.hunahcalls

import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.content.Context
import android.content.Intent
import android.media.AudioAttributes
import android.media.Ringtone
import android.media.RingtoneManager
import android.net.Uri
import android.os.Build
import android.os.Handler
import android.os.Looper
import android.os.PowerManager
import android.os.VibrationEffect
import android.os.Vibrator
import android.os.VibratorManager
import android.util.Log
import androidx.core.app.NotificationCompat
import java.net.HttpURLConnection
import java.net.URL
import java.util.concurrent.Executors

object HunahCallController {
    private const val TAG = "HunahCalls"
    const val CHANNEL_ID = "hunah_calls_native"
    const val NOTIFICATION_ID = 7101
    const val ACTION_ACCEPT = "com.example.hunah.call.ACCEPT"
    const val ACTION_DECLINE = "com.example.hunah.call.DECLINE"
    const val EXTRA_CALL_ID = "hunah_call_id"
    const val PREF_NAME = "hunah_calls_prefs"

    private const val KEY_ACTIVE_CALL = "active_call_id"
    private const val KEY_API_BASE = "api_base"
    private const val KEY_TOKEN = "auth_token"
    private const val DEFAULT_API = "https://api.example.com"

    private val mainHandler = Handler(Looper.getMainLooper())
    private val ioExecutor = Executors.newSingleThreadExecutor()
    private var ringtone: Ringtone? = null
    private var vibrator: Vibrator? = null
    private var timeoutRunnable: Runnable? = null
    private var proximityWakeLock: PowerManager.WakeLock? = null
    private var cpuWakeLock: PowerManager.WakeLock? = null

    private fun prefs(context: Context) =
        context.applicationContext.getSharedPreferences(PREF_NAME, Context.MODE_PRIVATE)

    fun syncSession(context: Context, token: String?, apiBase: String?) {
        val editor = prefs(context).edit()
        if (token.isNullOrBlank()) editor.remove(KEY_TOKEN) else editor.putString(KEY_TOKEN, token)
        if (!apiBase.isNullOrBlank()) editor.putString(KEY_API_BASE, apiBase)
        editor.apply()
    }

    fun activeCallId(context: Context): String? =
        prefs(context).getString(KEY_ACTIVE_CALL, null)

    fun isCallActive(context: Context, callId: String): Boolean =
        activeCallId(context) == callId

    fun handleIncomingCall(context: Context, data: Map<String, String>) {
        val app = context.applicationContext
        val callId = data["call_id"]?.takeIf { it.isNotBlank() } ?: return
        val callerName = (data["title"] ?: data["caller_name"] ?: "Hunah").trim().ifEmpty { "Hunah" }
        val french = (data["body"] ?: "").contains("Appel", ignoreCase = true)
        val video = data["video"] == "1"
        val message = when {
            video && french -> "Appel vidéo entrant"
            video -> "مكالمة فيديو واردة"
            !data["body"].isNullOrBlank() -> data["body"]!!
            french -> "Appel entrant"
            else -> "مكالمة واردة"
        }
        val timeoutSec = (data["ring_timeout"]?.toIntOrNull() ?: 45).coerceIn(10, 120)

        prefs(app).edit().putString(KEY_ACTIVE_CALL, callId).apply()
        startRinging(app)
        ensureChannel(app)

        val pendingFlags = PendingIntent.FLAG_UPDATE_CURRENT or if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.M) PendingIntent.FLAG_IMMUTABLE else 0
        val requestBase = callId.hashCode()

        val callIntent = Intent(app, IncomingCallActivity::class.java).apply {
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
            putExtra(EXTRA_CALL_ID, callId)
            putExtra("caller_name", callerName)
            putExtra("message", message)
            putExtra("french", french)
            putExtra("video", video)
            putExtra("ring_timeout", timeoutSec)
        }
        val callPendingIntent = PendingIntent.getActivity(app, requestBase, callIntent, pendingFlags)

        val acceptIntent = Intent(app, HunahCallActionReceiver::class.java).apply {
            action = ACTION_ACCEPT
            putExtra(EXTRA_CALL_ID, callId)
        }
        val acceptPendingIntent = PendingIntent.getBroadcast(app, requestBase + 1, acceptIntent, pendingFlags)

        val declineIntent = Intent(app, HunahCallActionReceiver::class.java).apply {
            action = ACTION_DECLINE
            putExtra(EXTRA_CALL_ID, callId)
        }
        val declinePendingIntent = PendingIntent.getBroadcast(app, requestBase + 2, declineIntent, pendingFlags)

        val acceptLabel = if (french) "Répondre" else "قبول"
        val declineLabel = if (french) "Refuser" else "رفض"

        val notification = NotificationCompat.Builder(app, CHANNEL_ID)
            .setSmallIcon(R.drawable.hunah_call_icon)
            .setContentTitle(callerName)
            .setContentText(message)
            .setCategory(NotificationCompat.CATEGORY_CALL)
            .setPriority(NotificationCompat.PRIORITY_MAX)
            .setVisibility(NotificationCompat.VISIBILITY_PUBLIC)
            .setOngoing(true)
            .setAutoCancel(false)
            .setOnlyAlertOnce(true)
            .setFullScreenIntent(callPendingIntent, true)
            .setContentIntent(callPendingIntent)
            .setTimeoutAfter(timeoutSec * 1000L)
            .addAction(android.R.drawable.ic_menu_call, acceptLabel, acceptPendingIntent)
            .addAction(android.R.drawable.ic_menu_close_clear_cancel, declineLabel, declinePendingIntent)
            .build()

        try {
            val manager = app.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.notify(NOTIFICATION_ID, notification)
        } catch (caught: Exception) {
            Log.w(TAG, "Unable to post incoming call notification", caught)
        }

        timeoutRunnable?.let { mainHandler.removeCallbacks(it) }
        val timeout = Runnable { dismissIncoming(app, callId) }
        timeoutRunnable = timeout
        mainHandler.postDelayed(timeout, timeoutSec * 1000L + 500L)
    }

    fun handleCallCancelled(context: Context, callId: String?) {
        dismissIncoming(context.applicationContext, callId)
    }

    fun dismissIncoming(context: Context, callId: String?) {
        val app = context.applicationContext
        val current = activeCallId(app)
        if (callId != null && current != null && current != callId) return
        timeoutRunnable?.let { mainHandler.removeCallbacks(it) }
        timeoutRunnable = null
        prefs(app).edit().remove(KEY_ACTIVE_CALL).apply()
        stopRinging()
        try {
            val manager = app.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
            manager.cancel(NOTIFICATION_ID)
        } catch (caught: Exception) {
            Log.w(TAG, "Unable to cancel call notification", caught)
        }
    }

    fun startRinging(context: Context) {
        stopRinging()
        val app = context.applicationContext
        try {
            val uri = RingtoneManager.getDefaultUri(RingtoneManager.TYPE_RINGTONE)
                ?: RingtoneManager.getDefaultUri(RingtoneManager.TYPE_NOTIFICATION)
            if (uri != null) {
                val player = RingtoneManager.getRingtone(app, uri)
                if (player != null) {
                    player.audioAttributes = AudioAttributes.Builder()
                        .setUsage(AudioAttributes.USAGE_NOTIFICATION_RINGTONE)
                        .setContentType(AudioAttributes.CONTENT_TYPE_SONIFICATION)
                        .build()
                    if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.P) {
                        player.isLooping = true
                    }
                    player.play()
                    ringtone = player
                }
            }
        } catch (caught: Exception) {
            Log.w(TAG, "Unable to play ringtone", caught)
        }
        try {
            val device = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
                (app.getSystemService(Context.VIBRATOR_MANAGER_SERVICE) as? VibratorManager)?.defaultVibrator
            } else {
                @Suppress("DEPRECATION")
                app.getSystemService(Context.VIBRATOR_SERVICE) as? Vibrator
            }
            if (device != null && device.hasVibrator()) {
                val pattern = longArrayOf(0, 900, 700)
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
                    device.vibrate(VibrationEffect.createWaveform(pattern, 0))
                } else {
                    @Suppress("DEPRECATION")
                    device.vibrate(pattern, 0)
                }
                vibrator = device
            }
        } catch (caught: Exception) {
            Log.w(TAG, "Unable to vibrate", caught)
        }
    }

    fun setProximityScreenOff(context: Context, enabled: Boolean) {
        try {
            if (enabled) {
                val manager = context.applicationContext.getSystemService(Context.POWER_SERVICE) as PowerManager
                val lock = proximityWakeLock ?: manager
                    .newWakeLock(PowerManager.PROXIMITY_SCREEN_OFF_WAKE_LOCK, "Hunah:CallProximity")
                    .apply { setReferenceCounted(false) }
                proximityWakeLock = lock
                if (!lock.isHeld) lock.acquire(2 * 60 * 60 * 1000L)
            } else {
                proximityWakeLock?.let {
                    if (it.isHeld) it.release(PowerManager.RELEASE_FLAG_WAIT_FOR_NO_PROXIMITY)
                }
            }
        } catch (caught: Exception) {
            Log.w(TAG, "Unable to update proximity screen lock", caught)
        }
    }

    fun setCallActive(context: Context, active: Boolean) {
        try {
            if (active) {
                val manager = context.applicationContext.getSystemService(Context.POWER_SERVICE) as PowerManager
                val lock = cpuWakeLock ?: manager
                    .newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "Hunah:CallCpu")
                    .apply { setReferenceCounted(false) }
                cpuWakeLock = lock
                if (!lock.isHeld) lock.acquire(2 * 60 * 60 * 1000L)
            } else {
                cpuWakeLock?.let { if (it.isHeld) it.release() }
            }
        } catch (caught: Exception) {
            Log.w(TAG, "Unable to update call wake lock", caught)
        }
    }

    fun stopRinging() {
        try {
            ringtone?.stop()
        } catch (caught: Exception) {
            // Ringtone already stopped.
        }
        ringtone = null
        try {
            vibrator?.cancel()
        } catch (caught: Exception) {
            // Vibrator already cancelled.
        }
        vibrator = null
    }

    fun openCallInApp(context: Context, callId: String, autoAccept: Boolean) {
        val uri = Uri.parse("hunah:///call/$callId?incoming=1" + if (autoAccept) "&autoAccept=1" else "")
        val intent = Intent(Intent.ACTION_VIEW, uri).apply {
            setPackage(context.packageName)
            addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        }
        try {
            context.startActivity(intent)
        } catch (caught: Exception) {
            Log.w(TAG, "Unable to open call screen", caught)
        }
    }

    fun declineInBackground(context: Context, callId: String) {
        val app = context.applicationContext
        val base = prefs(app).getString(KEY_API_BASE, null)?.takeIf { it.isNotBlank() } ?: DEFAULT_API
        val token = prefs(app).getString(KEY_TOKEN, null)
        ioExecutor.execute {
            try {
                val url = URL("${base.trimEnd('/')}/api/v1/calls/$callId/decline")
                val connection = url.openConnection() as HttpURLConnection
                connection.requestMethod = "POST"
                connection.connectTimeout = 8000
                connection.readTimeout = 8000
                connection.instanceFollowRedirects = false
                connection.setRequestProperty("Accept", "application/json")
                connection.setRequestProperty("Content-Type", "application/json")
                if (!token.isNullOrBlank()) connection.setRequestProperty("Authorization", "Bearer $token")
                connection.doOutput = true
                connection.outputStream.use { it.write("{}".toByteArray()) }
                val code = connection.responseCode
                try {
                    if (code in 200..299) connection.inputStream?.close() else connection.errorStream?.close()
                } catch (caught: Exception) {
                    // Ignore body read failure.
                }
                connection.disconnect()
                Log.d(TAG, "Declined call $callId with HTTP $code")
            } catch (caught: Exception) {
                Log.w(TAG, "Unable to decline call $callId", caught)
            }
        }
    }

    private fun ensureChannel(context: Context) {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.O) return
        val manager = context.getSystemService(Context.NOTIFICATION_SERVICE) as NotificationManager
        if (manager.getNotificationChannel(CHANNEL_ID) != null) return
        val channel = NotificationChannel(CHANNEL_ID, "Hunah Calls", NotificationManager.IMPORTANCE_HIGH).apply {
            description = "Incoming Hunah calls"
            lockscreenVisibility = android.app.Notification.VISIBILITY_PUBLIC
            enableVibration(false)
            setSound(null, null)
            setBypassDnd(true)
        }
        manager.createNotificationChannel(channel)
    }
}
