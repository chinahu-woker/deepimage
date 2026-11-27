package app.deepoperation.mobile.share

import android.app.Activity
import android.content.ActivityNotFoundException
import android.content.ClipData
import android.content.Intent
import android.content.pm.PackageManager
import androidx.core.content.FileProvider
import java.io.File

/** A directed system share; the user confirms in the receiving app. */
internal object SocialShare {
    class Failure(val code: String) : Exception(code)

    fun open(activity: Activity, arguments: Any?) {
        val args = arguments as? Map<*, *> ?: throw Failure("invalid")
        val target = when (args["platform"]) {
            "xiaohongshu" -> "com.xingin.xhs"
            "douyin" -> "com.ss.android.ugc.aweme"
            "wechat" -> "com.tencent.mm"
            else -> throw Failure("invalid")
        }
        val text = args["text"] as? String ?: ""
        if (text.length > 100_000) throw Failure("text_too_long")
        val rawFiles = args["files"] as? List<*> ?: throw Failure("invalid")
        if (rawFiles.size > 9) throw Failure("too_many")
        if (rawFiles.isEmpty() && text.isBlank()) throw Failure("empty")
        val root = File(activity.cacheDir, "social-publish").canonicalFile
        val files = checkedFiles(root, rawFiles)
        launch(activity, target, text, files)
    }

    internal fun checkedFiles(root: File, rawFiles: List<*>): List<Pair<File, String>> {
        if (rawFiles.size > 9) throw Failure("too_many")
        val base = root.canonicalFile
        var bytes = 0L
        val files = rawFiles.map { raw ->
            val entry = raw as? Map<*, *> ?: throw Failure("invalid")
            val mime = entry["mime"] as? String ?: throw Failure("invalid")
            if ((!mime.startsWith("image/") && !mime.startsWith("video/")) || mime == "image/svg+xml") {
                throw Failure("unsupported_media")
            }
            val file = File(entry["path"] as? String ?: throw Failure("invalid")).canonicalFile
            if (!file.path.startsWith(base.path + File.separator) || !file.isFile || !file.canRead()) {
                throw Failure("missing")
            }
            val length = file.length()
            bytes += length
            if (length <= 0) throw Failure("missing")
            if (length > 300L * 1024 * 1024 || bytes > 500L * 1024 * 1024) throw Failure("too_large")
            file to mime
        }
        if (files.any { it.second.startsWith("video/") } && files.size != 1) throw Failure("mixed_media")
        return files
    }

    private fun launch(activity: Activity, target: String, text: String, files: List<Pair<File, String>>) {
        try {
            @Suppress("DEPRECATION")
            activity.packageManager.getApplicationInfo(target, 0)
        } catch (_: PackageManager.NameNotFoundException) {
            throw Failure("not_installed")
        }
        val intent = Intent(if (files.size > 1) Intent.ACTION_SEND_MULTIPLE else Intent.ACTION_SEND).apply {
            setPackage(target)
            type = when {
                files.isEmpty() -> "text/plain"
                files.size == 1 -> files.first().second
                files.map { it.second }.distinct().size == 1 -> files.first().second
                else -> "image/*"
            }
            if (text.isNotBlank()) putExtra(Intent.EXTRA_TEXT, text)
            if (files.isNotEmpty()) {
                val uris = ArrayList(files.map { (file, _) ->
                    FileProvider.getUriForFile(activity, "${activity.packageName}.files", file)
                })
                if (uris.size == 1) putExtra(Intent.EXTRA_STREAM, uris.first())
                else putParcelableArrayListExtra(Intent.EXTRA_STREAM, uris)
                clipData = ClipData.newUri(activity.contentResolver, "media", uris.first()).apply {
                    for (uri in uris.drop(1)) addItem(ClipData.Item(uri))
                }
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)
            }
        }
        if (intent.resolveActivity(activity.packageManager) == null) throw Failure("unsupported_target")
        try {
            activity.startActivity(intent)
        } catch (_: ActivityNotFoundException) {
            throw Failure("unsupported_target")
        } catch (_: SecurityException) {
            throw Failure("unavailable")
        }
    }
}
