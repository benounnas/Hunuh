package expo.modules.hunahcalls

import android.app.LocaleManager
import android.os.Build
import android.os.LocaleList
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition

class HunahCallsModule : Module() {
    override fun definition() = ModuleDefinition {
        Name("HunahCalls")

        AsyncFunction("syncSession") { token: String?, apiBase: String? ->
            val context = appContext.reactContext ?: return@AsyncFunction false
            HunahCallController.syncSession(context, token, apiBase)
            true
        }

        AsyncFunction("startRinging") { ->
            val context = appContext.reactContext ?: return@AsyncFunction false
            HunahCallController.startRinging(context)
            true
        }

        AsyncFunction("stopRinging") { ->
            HunahCallController.stopRinging()
            true
        }

        AsyncFunction("dismissIncoming") { callId: String ->
            val context = appContext.reactContext ?: return@AsyncFunction false
            HunahCallController.dismissIncoming(context, callId)
            true
        }

        AsyncFunction("setCallActive") { active: Boolean ->
            val context = appContext.reactContext ?: return@AsyncFunction false
            HunahCallController.setCallActive(context, active)
            true
        }

        AsyncFunction("setProximityScreenOff") { enabled: Boolean ->
            val context = appContext.reactContext ?: return@AsyncFunction false
            HunahCallController.setProximityScreenOff(context, enabled)
            true
        }

        AsyncFunction("applyLocale") { language: String ->
            if (Build.VERSION.SDK_INT < Build.VERSION_CODES.TIRAMISU) {
                return@AsyncFunction false
            }
            try {
                val context = appContext.reactContext ?: return@AsyncFunction false
                val manager = context.getSystemService(LocaleManager::class.java) ?: return@AsyncFunction false
                val tag = if (language.startsWith("fr")) "fr" else "ar"
                val current = manager.applicationLocales
                val currentLanguage = if (current.isEmpty) null else current[0]?.language
                if (currentLanguage != tag) {
                    manager.applicationLocales = LocaleList.forLanguageTags(tag)
                }
                true
            } catch (caught: Exception) {
                false
            }
        }
    }
}
