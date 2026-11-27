package app.deepoperation.mobile

import android.content.Context
import io.flutter.embedding.engine.FlutterEngine
import io.flutter.embedding.engine.FlutterEngineCache
import io.flutter.embedding.engine.dart.DartExecutor
import app.deepoperation.mobile.files.FilesPlugin
import app.deepoperation.mobile.links.LinksPlugin
import app.deepoperation.mobile.notify.NotifyPlugin
import app.deepoperation.mobile.phone.PhonePlugin
import app.deepoperation.mobile.runtime.RuntimePlugin
import app.deepoperation.mobile.share.SharePlugin
import app.deepoperation.mobile.shortcuts.ShortcutsPlugin
import app.deepoperation.mobile.update.UpdatePlugin
import app.deepoperation.mobile.voice.VoicePlugin

/** Activity and the companion service own leases on this same process engine. */
object DshFlutterEngine {
    const val ENGINE_ID = "dsh-main"

    @Synchronized
    fun getOrCreate(context: Context): FlutterEngine {
        val cache = FlutterEngineCache.getInstance()
        cache.get(ENGINE_ID)?.let { return it }
        return FlutterEngine(context.applicationContext).also { engine ->
            engine.plugins.add(RuntimePlugin())
            engine.plugins.add(PhonePlugin())
            engine.plugins.add(NotifyPlugin())
            engine.plugins.add(app.deepoperation.mobile.push.AnnouncementPushPlugin())
            engine.plugins.add(FilesPlugin())
            engine.plugins.add(LinksPlugin())
            engine.plugins.add(UpdatePlugin())
            engine.plugins.add(VoicePlugin())
            engine.plugins.add(SharePlugin())
            engine.plugins.add(ShortcutsPlugin())
            engine.plugins.add(app.deepoperation.mobile.diagnostics.DiagnosticsPlugin())
            engine.plugins.add(app.deepoperation.mobile.media.MediaPlugin())
            engine.plugins.add(app.deepoperation.mobile.media.MediaVideoPlugin())
            engine.plugins.add(app.deepoperation.mobile.icons.LauncherIconPlugin())
            engine.plugins.add(app.deepoperation.mobile.theme.DynamicColorPlugin())
            engine.plugins.add(app.deepoperation.mobile.performance.PerformancePlugin())
            engine.plugins.add(app.deepoperation.mobile.pet.PetOverlayPlugin())
            engine.plugins.add(app.deepoperation.mobile.islands.IslandsPlugin())
            engine.plugins.add(app.deepoperation.mobile.nativemedia.NativeMediaPlugin())
            engine.plugins.add(app.deepoperation.mobile.nativefiles.NativeFilesPlugin())
            engine.plugins.add(app.deepoperation.mobile.web.WebFilesPlugin())
            engine.plugins.add(app.deepoperation.mobile.launch.LaunchPlugin())
            engine.plugins.add(app.deepoperation.mobile.launch.LaunchClipPlugin())
            engine.plugins.add(app.deepoperation.mobile.icons.PictureShortcutPlugin())
            engine.plugins.add(app.deepoperation.mobile.usage.UsagePlugin())
            engine.plugins.add(app.deepoperation.mobile.companion.CompanionVoicePlugin())
            engine.plugins.add(app.deepoperation.mobile.speech.SpeechPlugin())
            engine.plugins.add(app.deepoperation.mobile.companion.CompanionWidgetPlugin())
            engine.plugins.add(app.deepoperation.mobile.companion.CompanionReminderPlugin())
            engine.plugins.add(app.deepoperation.mobile.companion.CompanionMapPlugin())
            engine.plugins.add(app.deepoperation.mobile.companion.CompanionEmbeddingPlugin())
            engine.plugins.add(app.deepoperation.mobile.companion.CompanionNoticesPlugin())
            engine.plugins.add(app.deepoperation.mobile.companion.CompanionAlwaysOnPlugin())
            engine.dartExecutor.executeDartEntrypoint(DartExecutor.DartEntrypoint.createDefault())
            cache.put(ENGINE_ID, engine)
        }
    }

}
