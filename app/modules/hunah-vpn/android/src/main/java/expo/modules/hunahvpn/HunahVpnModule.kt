package expo.modules.hunahvpn

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.net.VpnService
import com.wireguard.android.backend.GoBackend
import com.wireguard.android.backend.Statistics
import com.wireguard.android.backend.Tunnel
import com.wireguard.config.Config
import expo.modules.kotlin.activityresult.AppContextActivityResultContract
import expo.modules.kotlin.activityresult.AppContextActivityResultLauncher
import expo.modules.kotlin.exception.CodedException
import expo.modules.kotlin.functions.Coroutine
import expo.modules.kotlin.modules.Module
import expo.modules.kotlin.modules.ModuleDefinition
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import java.io.BufferedReader
import java.io.StringReader

class VpnNativeException(code: String, message: String) : CodedException(code, message, null)

private class VpnConsentContract : AppContextActivityResultContract<String, Boolean> {
    override fun createIntent(context: Context, input: String): Intent =
        VpnService.prepare(context) ?: Intent()

    override fun parseResult(input: String, resultCode: Int, intent: Intent?): Boolean =
        resultCode == Activity.RESULT_OK
}

private class HunahTunnel(private val tunnelName: String) : Tunnel {
    override fun getName(): String = tunnelName

    override fun onStateChange(newState: Tunnel.State) {
        // State is polled through getStatus.
    }
}

class HunahVpnModule : Module() {
    private var backend: GoBackend? = null
    private var activeTunnel: Tunnel? = null
    private lateinit var consentLauncher: AppContextActivityResultLauncher<String, Boolean>

    private fun androidContext(): Context =
        appContext.reactContext?.applicationContext
            ?: throw VpnNativeException("unavailable", "No Android context")

    private fun backend(): GoBackend =
        backend ?: GoBackend(androidContext()).also { backend = it }

    override fun definition() = ModuleDefinition {
        Name("HunahVpn")

        RegisterActivityContracts {
            consentLauncher = registerForActivityResult(VpnConsentContract())
        }

        AsyncFunction("connect") Coroutine { name: String, configText: String ->
            val context = androidContext()
            val cleanName = name.trim().ifEmpty { "Hunah" }.take(32)
            val config = try {
                Config.parse(BufferedReader(StringReader(configText)))
            } catch (caught: Exception) {
                throw VpnNativeException("bad_config", caught.message ?: "Invalid WireGuard config")
            }

            val prepareIntent = VpnService.prepare(context)
            if (prepareIntent != null) {
                val granted = try {
                    consentLauncher.launch("vpn")
                } catch (caught: Exception) {
                    false
                }
                if (!granted) throw VpnNativeException("consent_required", "VPN consent is required")
            }

            try {
                val tunnel = HunahTunnel(cleanName)
                withContext(Dispatchers.IO) {
                    backend().setState(tunnel, Tunnel.State.UP, config)
                }
                activeTunnel = tunnel
                true
            } catch (caught: CodedException) {
                throw caught
            } catch (caught: Exception) {
                throw VpnNativeException("connect_failed", caught.message ?: "Unable to start VPN")
            }
        }

        AsyncFunction("disconnect") Coroutine { ->
            val tunnel = activeTunnel
            if (tunnel != null) {
                try {
                    withContext(Dispatchers.IO) {
                        backend().setState(tunnel, Tunnel.State.DOWN, null)
                    }
                } catch (caught: Exception) {
                    // The tunnel is already down.
                }
            }
            activeTunnel = null
            true
        }

        AsyncFunction("getStatus") Coroutine { ->
            readStatus()
        }
    }

    private suspend fun readStatus(): Map<String, Any> {
        val tunnel = activeTunnel ?: return mapOf(
            "connected" to false,
            "rx" to 0.0,
            "tx" to 0.0,
        )
        return try {
            withContext(Dispatchers.IO) {
                val wireGuard = backend()
                val state = wireGuard.getState(tunnel)
                if (state != Tunnel.State.UP) {
                    mapOf("connected" to false, "rx" to 0.0, "tx" to 0.0)
                } else {
                    val stats: Statistics = wireGuard.getStatistics(tunnel)
                    mapOf(
                        "connected" to true,
                        "rx" to stats.totalRx().toDouble(),
                        "tx" to stats.totalTx().toDouble(),
                    )
                }
            }
        } catch (caught: Exception) {
            mapOf("connected" to false, "rx" to 0.0, "tx" to 0.0)
        }
    }
}
