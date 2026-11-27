package app.deepoperation.mobile.push

import android.app.Activity
import android.content.Context
import android.content.Intent
import android.os.Bundle
import com.alibaba.sdk.android.push.AndroidPopupActivity
import com.alibaba.sdk.android.push.MessageReceiver
import com.alibaba.sdk.android.push.notification.CPushMessage
import io.flutter.embedding.engine.plugins.FlutterPlugin
import io.flutter.embedding.engine.plugins.activity.ActivityAware
import io.flutter.embedding.engine.plugins.activity.ActivityPluginBinding
import io.flutter.plugin.common.MethodChannel
import io.flutter.plugin.common.PluginRegistry
import org.json.JSONObject

private const val EXTRA = "deepoperation.announcement"
private fun openAnnouncement(context: Context, extra: Map<String, String>?) {
    if (extra?.get("type") != "newapi_announcement") return
    if (!Regex("^[a-f0-9]{64}$").matches(extra["id"].orEmpty()) ||
        !Regex("^[a-f0-9]{64}$").matches(extra["originHash"].orEmpty())) return
    val payload = JSONObject(mapOf("type" to extra["type"], "id" to extra["id"], "originHash" to extra["originHash"])).toString()
    context.startActivity(Intent(context, app.deepoperation.mobile.MainActivity::class.java)
        .addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP or Intent.FLAG_ACTIVITY_SINGLE_TOP)
        .putExtra(EXTRA, payload))
}
private fun parseExtra(raw: String?): Map<String, String>? = try {
    val json = JSONObject(raw ?: "{}")
    json.keys().asSequence().associateWith { json.optString(it) }
} catch (_: Exception) { null }

/** No Flutter dependency in receiver callbacks: a cleared process can still open its notice. */
class AnnouncementReceiver : MessageReceiver() {
    override fun onMessage(context: Context, message: CPushMessage?) { }
    override fun onNotificationReceivedInApp(context: Context, title: String?, summary: String?, extraMap: Map<String, String>?, openType: Int, openActivity: String?, openUrl: String?) { }
    override fun onNotificationOpened(context: Context, title: String?, summary: String?, extraMap: String?) = openAnnouncement(context, parseExtra(extraMap))
    override fun onNotificationClickedWithNoAction(context: Context, title: String?, summary: String?, extraMap: String?) = openAnnouncement(context, parseExtra(extraMap))
    override fun onNotification(context: Context, title: String?, summary: String?, extraMap: Map<String, String>?) { /* SDK displays the notice; refresh from /status on resume. */ }
    override fun onNotificationRemoved(context: Context, messageId: String?) { }
}
class AnnouncementPopupActivity : AndroidPopupActivity() {
    override fun onSysNoticeOpened(title: String?, summary: String?, extraMap: Map<String, String>?) {
        openAnnouncement(this, extraMap)
        finish()
    }
    override fun onNotPushData(intent: Intent?) { finish() }
}
class AnnouncementPushPlugin : FlutterPlugin, ActivityAware, PluginRegistry.NewIntentListener {
    private var channel: MethodChannel? = null
    private var binding: ActivityPluginBinding? = null
    private var ready = false
    private var pending: Map<String, String>? = null
    override fun onAttachedToEngine(binding: FlutterPlugin.FlutterPluginBinding) {
        channel = MethodChannel(binding.binaryMessenger, "deepoperation/announcement_push").also { ch ->
            ch.setMethodCallHandler { call, result ->
                if (call.method == "ready") { ready = true; result.success(pending); pending = null }
                else result.notImplemented()
            }
        }
    }
    private fun take(intent: Intent?): Boolean {
        val raw = intent?.getStringExtra(EXTRA) ?: return false
        intent.removeExtra(EXTRA)
        val payload = parseExtra(raw) ?: return false
        if (ready) channel?.invokeMethod("opened", payload) else pending = payload
        return true
    }
    override fun onNewIntent(intent: Intent): Boolean = take(intent)
    override fun onAttachedToActivity(binding: ActivityPluginBinding) {
        this.binding = binding
        binding.addOnNewIntentListener(this)
        take(binding.activity.intent)
    }
    override fun onDetachedFromActivity() { binding?.removeOnNewIntentListener(this); binding = null }
    override fun onDetachedFromActivityForConfigChanges() = onDetachedFromActivity()
    override fun onReattachedToActivityForConfigChanges(binding: ActivityPluginBinding) = onAttachedToActivity(binding)
    override fun onDetachedFromEngine(binding: FlutterPlugin.FlutterPluginBinding) { channel?.setMethodCallHandler(null); channel = null; ready = false }
}
