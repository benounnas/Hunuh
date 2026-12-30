package expo.modules.hunahcalls

import android.app.Activity
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.WindowManager
import android.widget.FrameLayout
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.TextView

class IncomingCallActivity : Activity() {
    private val handler = Handler(Looper.getMainLooper())
    private var callId: String? = null
    private var timeoutSec = 45
    private var pollRunnable: Runnable? = null
    private var timeoutRunnable: Runnable? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        val id = intent?.getStringExtra(HunahCallController.EXTRA_CALL_ID)?.takeIf { it.isNotBlank() }
        if (id == null) {
            finish()
            return
        }
        callId = id
        val callerName = intent.getStringExtra("caller_name")?.trim()?.takeIf { it.isNotEmpty() } ?: "Hunah"
        val french = intent.getBooleanExtra("french", false) || (intent.getStringExtra("message") ?: "").contains("Appel", ignoreCase = true)
        val video = intent.getBooleanExtra("video", false)
        val message = intent.getStringExtra("message")?.takeIf { it.isNotBlank() }
            ?: when {
                video && french -> "Appel vidéo entrant"
                video -> "مكالمة فيديو واردة"
                french -> "Appel entrant"
                else -> "مكالمة واردة"
            }
        timeoutSec = intent.getIntExtra("ring_timeout", 45).coerceIn(10, 120)
        showOverLockScreen()
        setContentView(buildUi(id, callerName, message, french))
        startWatching(id)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        recreate()
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        declineCall()
    }

    override fun onDestroy() {
        pollRunnable?.let { handler.removeCallbacks(it) }
        timeoutRunnable?.let { handler.removeCallbacks(it) }
        super.onDestroy()
    }

    private fun showOverLockScreen() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O_MR1) {
            setShowWhenLocked(true)
            setTurnScreenOn(true)
        } else {
            @Suppress("DEPRECATION")
            window.addFlags(WindowManager.LayoutParams.FLAG_SHOW_WHEN_LOCKED or WindowManager.LayoutParams.FLAG_TURN_SCREEN_ON)
        }
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
    }

    private fun dp(value: Int): Int =
        TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_DIP, value.toFloat(), resources.displayMetrics).toInt()

    private fun buildUi(id: String, callerName: String, message: String, french: Boolean): View {
        val root = FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
            layoutDirection = if (french) View.LAYOUT_DIRECTION_LTR else View.LAYOUT_DIRECTION_RTL
        }

        val column = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER_HORIZONTAL
            setPadding(dp(32), 0, dp(32), 0)
        }

        val initial = callerName.trim().firstOrNull()?.toString()?.uppercase() ?: "H"
        val avatar = TextView(this).apply {
            text = initial
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 44f)
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            gravity = Gravity.CENTER
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.parseColor("#276EF1"))
            }
        }
        column.addView(avatar, LinearLayout.LayoutParams(dp(112), dp(112)))

        val nameView = TextView(this).apply {
            text = callerName
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 26f)
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            gravity = Gravity.CENTER
            maxLines = 2
        }
        column.addView(nameView, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
            topMargin = dp(24)
        })

        val messageView = TextView(this).apply {
            text = message
            setTextColor(Color.parseColor("#E6FFFFFF"))
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 17f)
            gravity = Gravity.CENTER
            maxLines = 2
        }
        column.addView(messageView, LinearLayout.LayoutParams(LinearLayout.LayoutParams.MATCH_PARENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
            topMargin = dp(10)
        })

        root.addView(column, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.CENTER))

        val actions = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER
        }

        val acceptLabel = if (french) "Répondre" else "قبول"
        val declineLabel = if (french) "Refuser" else "رفض"
        val acceptButton = actionButton("ic_menu_call", acceptLabel, "#0E8345", rotate = false) { acceptCall() }
        val declineButton = actionButton("ic_menu_call", declineLabel, "#DE1135", rotate = true) { declineCall() }

        // With RTL layout the decline button lands on the right and accept on the left,
        // matching the in-app Arabic overlay. In LTR decline stays left and accept right.
        actions.addView(declineButton)
        actions.addView(acceptButton)

        root.addView(actions, FrameLayout.LayoutParams(FrameLayout.LayoutParams.MATCH_PARENT, FrameLayout.LayoutParams.WRAP_CONTENT, Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL).apply {
            bottomMargin = dp(56)
            leftMargin = dp(20)
            rightMargin = dp(20)
        })

        return root
    }

    private fun actionButton(iconName: String, label: String, colorHex: String, rotate: Boolean, onClick: () -> Unit): View {
        val column = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            gravity = Gravity.CENTER
            setPadding(dp(8), dp(8), dp(8), dp(8))
            isClickable = true
            isFocusable = true
            contentDescription = label
            setOnClickListener { onClick() }
        }

        val circle = FrameLayout(this).apply {
            background = GradientDrawable().apply {
                shape = GradientDrawable.OVAL
                setColor(Color.parseColor(colorHex))
            }
        }
        val iconRes = resources.getIdentifier(iconName, "drawable", "android").takeIf { it != 0 } ?: android.R.drawable.ic_menu_call
        val icon = ImageView(this).apply {
            setImageResource(iconRes)
            setColorFilter(Color.WHITE)
            if (rotate) rotation = 135f
        }
        circle.addView(icon, FrameLayout.LayoutParams(dp(34), dp(34), Gravity.CENTER))
        column.addView(circle, LinearLayout.LayoutParams(dp(76), dp(76)))

        val text = TextView(this).apply {
            text = label
            setTextColor(Color.WHITE)
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 16f)
            typeface = Typeface.create(Typeface.DEFAULT, Typeface.BOLD)
            gravity = Gravity.CENTER
        }
        column.addView(text, LinearLayout.LayoutParams(LinearLayout.LayoutParams.WRAP_CONTENT, LinearLayout.LayoutParams.WRAP_CONTENT).apply {
            topMargin = dp(10)
        })

        val params = LinearLayout.LayoutParams(0, LinearLayout.LayoutParams.WRAP_CONTENT, 1f)
        column.layoutParams = params
        return column
    }

    private fun startWatching(id: String) {
        val poll = object : Runnable {
            override fun run() {
                if (isFinishing || isDestroyed) return
                if (!HunahCallController.isCallActive(this@IncomingCallActivity, id)) {
                    finish()
                    return
                }
                handler.postDelayed(this, 400)
            }
        }
        pollRunnable = poll
        handler.postDelayed(poll, 400)

        val timeout = Runnable {
            if (!isFinishing && !isDestroyed) {
                HunahCallController.dismissIncoming(this@IncomingCallActivity, id)
                finish()
            }
        }
        timeoutRunnable = timeout
        handler.postDelayed(timeout, timeoutSec * 1000L + 1000L)
    }

    private fun acceptCall() {
        val id = callId ?: return
        HunahCallController.dismissIncoming(this, id)
        HunahCallController.openCallInApp(this, id, autoAccept = true)
        finish()
    }

    private fun declineCall() {
        val id = callId ?: return
        HunahCallController.dismissIncoming(this, id)
        HunahCallController.declineInBackground(this, id)
        finish()
    }
}
