package expo.modules.hunahcalls

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent

class HunahCallActionReceiver : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent?) {
        val callId = intent?.getStringExtra(HunahCallController.EXTRA_CALL_ID)?.takeIf { it.isNotBlank() } ?: return
        when (intent.action) {
            HunahCallController.ACTION_ACCEPT -> {
                HunahCallController.dismissIncoming(context, callId)
                HunahCallController.openCallInApp(context, callId, autoAccept = true)
            }
            HunahCallController.ACTION_DECLINE -> {
                HunahCallController.dismissIncoming(context, callId)
                HunahCallController.declineInBackground(context, callId)
            }
        }
    }
}
