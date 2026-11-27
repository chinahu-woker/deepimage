package app.deepoperation.mobile.icons

import android.app.ActivityManager.TaskDescription
import android.content.Context
import android.graphics.Bitmap
import android.graphics.Canvas

/** Recents uses the selected launcher artwork, including tasks opened directly or by links. */
internal object TaskIconDescription {
    @Suppress("DEPRECATION") // OEM Recents can ignore resource icons; a bitmap also supports API 26+.
    fun withIcon(context: Context, source: TaskDescription): TaskDescription {
        val variant = LauncherIconPlugin.current(context)
        val resource = context.resources.getIdentifier(LauncherIcons.mipmapOf(variant), "mipmap", context.packageName)
        val label = source.label ?: context.applicationInfo.loadLabel(context.packageManager).toString()
        // Supplying pixels bypasses OEM caches of the old Activity/Application icon.
        // Adaptive icons are XML, so render through Drawable rather than BitmapFactory.
        val drawable = context.getDrawable(resource)!!
        val side = (48 * context.resources.displayMetrics.density).toInt().coerceAtLeast(1)
        val bitmap = Bitmap.createBitmap(side, side, Bitmap.Config.ARGB_8888)
        drawable.setBounds(0, 0, side, side)
        drawable.draw(Canvas(bitmap))
        // Flutter owns the label and primary task colour; keep both on every update.
        return TaskDescription(label, bitmap, source.primaryColor)
    }
}
