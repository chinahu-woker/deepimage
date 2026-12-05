package app.deepoperation.mobile.runtime

import android.os.PowerManager
import android.test.ServiceTestCase

@Suppress("DEPRECATION")
class GenerationWakeLockTest : ServiceTestCase<DshService>(DshService::class.java) {
    fun testIdleAndBackgroundGeneration() {
        setupService()
        val lock = DshService::class.java.getDeclaredField("wakeLock").apply { isAccessible = true }
        fun held() = (lock.get(service) as? PowerManager.WakeLock)?.isHeld == true
        try {
            service.updateEngineWakeLock(RuntimeController.Phase.RUNNING, false)
            assertFalse(held())
            service.updateEngineWakeLock(RuntimeController.Phase.STARTING, false)
            assertTrue(held())
            service.updateEngineWakeLock(RuntimeController.Phase.RUNNING, true)
            assertTrue(held())
            service.updateEngineWakeLock(RuntimeController.Phase.RUNNING, true)
            service.updateEngineWakeLock(RuntimeController.Phase.RUNNING, false)
            assertFalse(held())
        } finally {
            service.updateEngineWakeLock(RuntimeController.Phase.INSTALLED, false)
        }
    }
}
