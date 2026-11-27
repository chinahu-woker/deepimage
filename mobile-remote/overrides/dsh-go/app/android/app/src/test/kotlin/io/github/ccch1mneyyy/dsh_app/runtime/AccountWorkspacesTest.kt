package app.deepoperation.mobile.runtime

import org.junit.Assert.*
import org.junit.Test
import java.io.File
import java.nio.file.Files

class AccountWorkspacesTest {
    private val a = "a".repeat(64)
    private val b = "b".repeat(64)
    private class Fixture : AutoCloseable {
        val dir = Files.createTempDirectory("account-workspaces").toFile()
        val home = File(dir, "rootfs/root").apply { mkdirs() }
        val extra = File(dir, "skills").apply { mkdirs() }
        val state = File(dir, "account-workspaces")
        fun store(sync: () -> Unit = {}) = AccountWorkspaces(home, state, listOf(extra), sync)
        override fun close() { dir.deleteRecursively() }
    }
    @Test fun newAccountStartsEmptyAndSwitchingBackRestoresBothHomesAndSkills() = Fixture().use { f ->
        File(f.home, "conversation").writeText("A conversation")
        File(f.extra, "private-skill").writeText("A skill")
        f.store().select(b, a)
        assertFalse(File(f.home, "conversation").exists())
        assertFalse(File(f.extra, "private-skill").exists())
        File(f.home, "conversation").writeText("B conversation")
        File(f.extra, "private-skill").writeText("B skill")
        f.store().select(a, a)
        assertEquals("A conversation", File(f.home, "conversation").readText())
        assertEquals("A skill", File(f.extra, "private-skill").readText())
        f.store().select(b, a)
        assertEquals("B conversation", File(f.home, "conversation").readText())
        assertEquals("B skill", File(f.extra, "private-skill").readText())
        assertTrue(f.store().isSelected(b, a))
    }
    @Test fun recoveryFinishesAtEveryDurableBoundaryWithoutLosingEitherAccount() {
        // marker, journal, two renames per slot, commit marker
        for (failureAt in 1..7) Fixture().use { f ->
            File(f.home, "A").writeText("private A")
            File(f.extra, "A").writeText("skill A")
            var boundary = 0
            try { f.store { if (++boundary == failureAt) throw IllegalStateException("power loss") }.select(b, a) }
            catch (_: IllegalStateException) { }
            f.store().select(b, a)
            assertFalse(File(f.home, "A").exists())
            assertFalse(File(f.extra, "A").exists())
            File(f.home, "B").writeText("private B")
            f.store().select(a, a)
            assertEquals("private A", File(f.home, "A").readText())
            assertEquals("skill A", File(f.extra, "A").readText())
            f.store().select(b, a)
            assertEquals("private B", File(f.home, "B").readText())
        }
    }
    @Test fun invalidOwnerCannotCreateOrTraverseAccountPaths() = Fixture().use { f ->
        try { f.store().select("../outside", a); fail("invalid account admitted") }
        catch (_: IllegalArgumentException) { }
        assertFalse(f.state.exists())
    }
}
