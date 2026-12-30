package expo.modules.hunahcalls

import android.app.ActivityManager
import android.content.Context
import android.os.Process
import android.util.Log
import com.google.firebase.messaging.FirebaseMessagingService
import com.google.firebase.messaging.RemoteMessage

class HunahMessagingService : FirebaseMessagingService() {
    private val expoDelegate: Any? by lazy {
        try {
            val cls = Class.forName("expo.modules.notifications.service.delegates.FirebaseMessagingDelegate")
            cls.getConstructor(Context::class.java).newInstance(this)
        } catch (caught: Throwable) {
            Log.w(TAG, "Expo notifications delegate unavailable", caught)
            null
        }
    }

    override fun onMessageReceived(message: RemoteMessage) {
        val data = message.data
        when (data["type"]) {
            "incoming_call" -> {
                if (isAppInForeground()) {
                    forwardMessage(message)
                } else {
                    HunahCallController.handleIncomingCall(applicationContext, data)
                }
            }
            "call_cancelled" -> {
                HunahCallController.handleCallCancelled(applicationContext, data["call_id"])
                forwardMessage(message)
            }
            else -> forwardMessage(message)
        }
    }

    override fun onNewToken(token: String) {
        val delegate = expoDelegate ?: return
        try {
            delegate.javaClass.getMethod("onNewToken", String::class.java).invoke(delegate, token)
        } catch (caught: Throwable) {
            Log.w(TAG, "Unable to forward FCM token", caught)
        }
    }

    override fun onDeletedMessages() {
        val delegate = expoDelegate ?: return
        try {
            delegate.javaClass.getMethod("onDeletedMessages").invoke(delegate)
        } catch (caught: Throwable) {
            Log.w(TAG, "Unable to forward deleted messages", caught)
        }
    }

    private fun forwardMessage(message: RemoteMessage) {
        val delegate = expoDelegate ?: return
        try {
            delegate.javaClass.getMethod("onMessageReceived", RemoteMessage::class.java).invoke(delegate, message)
        } catch (caught: Throwable) {
            Log.w(TAG, "Unable to forward FCM message", caught)
        }
    }

    private fun isAppInForeground(): Boolean {
        return try {
            val manager = getSystemService(Context.ACTIVITY_SERVICE) as ActivityManager
            val pid = Process.myPid()
            manager.runningAppProcesses?.any {
                it.pid == pid && it.importance == ActivityManager.RunningAppProcessInfo.IMPORTANCE_FOREGROUND
            } == true
        } catch (caught: Exception) {
            false
        }
    }

    companion object {
        private const val TAG = "HunahCalls"
    }
}
