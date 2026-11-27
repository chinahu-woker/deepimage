package app.deepoperation.mobile.update

import android.app.Notification
import android.app.NotificationChannel
import android.app.NotificationManager
import android.app.PendingIntent
import android.app.Service
import android.content.Context
import android.content.Intent
import android.os.IBinder
import androidx.core.app.NotificationCompat
import androidx.core.content.ContextCompat
import app.deepoperation.mobile.R
import app.deepoperation.mobile.i18n.AppStrings

/** Keeps the existing resumable downloader alive, with a persistent route back to its progress. */
class UpdateDownloadService : Service() {
    override fun onBind(intent: Intent?): IBinder? = null

    override fun onStartCommand(intent: Intent?, flags: Int, startId: Int): Int {
        val phase = intent?.getStringExtra("phase") ?: "clear"
        val manager = getSystemService(NotificationManager::class.java)
        if (phase == "clear") {
            stopForeground(STOP_FOREGROUND_REMOVE)
            manager.cancel(ID)
            stopSelf()
            return START_NOT_STICKY
        }
        manager.createNotificationChannel(NotificationChannel(CHANNEL, AppStrings.get(this, R.string.update_download_channel), NotificationManager.IMPORTANCE_LOW))
        val received = intent?.getLongExtra("received", 0) ?: 0
        val total = intent?.getLongExtra("total", 0) ?: 0
        val progress = if (total > 0) (received * 100 / total).toInt().coerceIn(0, 100) else 0
        val body = when (phase) {
            "ready" -> AppStrings.get(this, R.string.update_download_ready)
            "verifying" -> AppStrings.get(this, R.string.update_download_verifying)
            "failed" -> AppStrings.get(this, R.string.update_download_failed)
            else -> AppStrings.get(this, R.string.update_download_progress,
                if (total > 0) "$progress%" else "${received / 1048576} MB")
        }
        val launch = packageManager.getLaunchIntentForPackage(packageName)!!.apply {
            addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        }
        val tap = PendingIntent.getActivity(this, ID, launch, PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE)
        val active = phase == "downloading" || phase == "verifying"
        val note = NotificationCompat.Builder(this, CHANNEL)
            .setSmallIcon(R.drawable.ic_stat_dsh)
            .setContentTitle("deepOperation ${intent?.getStringExtra("version").orEmpty()}")
            .setContentText(body).setContentIntent(tap).setOnlyAlertOnce(true)
            .setCategory(Notification.CATEGORY_PROGRESS).setOngoing(active).setAutoCancel(!active)
            .apply { if (active) setProgress(100, progress, total <= 0 || phase == "verifying") }
            .build()
        startForeground(ID, note)
        if (!active) {
            stopForeground(STOP_FOREGROUND_DETACH)
            stopSelf()
        }
        return START_NOT_STICKY
    }

    companion object {
        private const val CHANNEL = "deepoperation.updates"
        private const val ID = 7406
        fun update(context: Context, values: Map<*, *>) {
            val phase = values["phase"] as? String ?: "clear"
            if (phase == "clear") {
                context.stopService(Intent(context, UpdateDownloadService::class.java))
                context.getSystemService(NotificationManager::class.java).cancel(ID)
                return
            }
            val intent = Intent(context, UpdateDownloadService::class.java)
                .putExtra("phase", phase).putExtra("version", values["version"] as? String)
                .putExtra("received", (values["received"] as? Number)?.toLong() ?: 0L)
                .putExtra("total", (values["total"] as? Number)?.toLong() ?: 0L)
            ContextCompat.startForegroundService(context, intent)
        }
    }
}
