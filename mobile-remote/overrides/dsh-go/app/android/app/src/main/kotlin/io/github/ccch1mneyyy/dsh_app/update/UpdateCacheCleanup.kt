package app.deepoperation.mobile.update

import android.content.BroadcastReceiver
import android.content.Context
import android.content.Intent
import android.os.Build
import java.io.File

class UpdateCacheCleanup : BroadcastReceiver() {
    override fun onReceive(context: Context, intent: Intent) {
        if (intent.action != Intent.ACTION_MY_PACKAGE_REPLACED) return
        val pkg = context.packageManager.getPackageInfo(context.packageName, 0)
        @Suppress("DEPRECATION")
        val installed = if (Build.VERSION.SDK_INT >= 28) pkg.longVersionCode else pkg.versionCode.toLong()
        val name = Regex("""deepoperation-(\d+)-(?:arm64|x64)\.apk(?:\.part)?""")
        listOf(File(context.cacheDir, "updates"), File(context.filesDir, "updates")).forEach { directory ->
        directory.listFiles()?.forEach { file ->
            val build = name.matchEntire(file.name)?.groupValues?.get(1)?.toLongOrNull()
            if (build != null && build <= installed) file.delete()
        }
        }
    }
}
