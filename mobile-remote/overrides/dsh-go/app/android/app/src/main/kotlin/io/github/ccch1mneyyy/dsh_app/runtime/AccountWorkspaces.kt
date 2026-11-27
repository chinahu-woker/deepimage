package app.deepoperation.mobile.runtime

import java.io.File
import java.io.FileOutputStream
import java.nio.file.Files
import java.nio.file.StandardCopyOption

/** Account homes live outside the guest root. Only the selected home is visible
 * at /root. The runtime worker must quiesce all guest processes before select. */
internal class AccountWorkspaces(private val home: File, private val state: File, private val auxiliary: List<File> = emptyList(), private val sync: () -> Unit = {}) {
    private val active = File(state, "active")
    private val journal = File(state, "switch")
    private fun valid(id: String) = id.matches(Regex("[a-f0-9]{64}"))
    private val slots get() = listOf(home) + auxiliary
    private fun stored(id: String, slot: Int) = File(state, "homes/$id/$slot")
    private fun readActive(): String? = if (!active.exists()) null else active.readText().trim().also {
        check(valid(it)) { "invalid workspace owner" }
    }
    fun isSelected(target: String, legacy: String?): Boolean {
        require(valid(target) && (legacy == null || valid(legacy)))
        return !journal.exists() && (readActive() ?: legacy ?: target) == target
    }
    private fun atomic(file: File, value: String) {
        file.parentFile!!.mkdirs()
        val temporary = File(file.parentFile, file.name + ".new")
        FileOutputStream(temporary).use { it.write(value.toByteArray()); it.fd.sync() }
        Files.move(temporary.toPath(), file.toPath(), StandardCopyOption.ATOMIC_MOVE, StandardCopyOption.REPLACE_EXISTING)
        sync()
    }
    fun recover() {
        if (!journal.exists()) return
        val ids = journal.readText().trim().split('\n')
        check(ids.size == 2 && ids.all(::valid) && ids[0] != ids[1]) { "invalid workspace transaction" }
        for ((index, current) in slots.withIndex()) {
            val from = stored(ids[0], index); val to = stored(ids[1], index)
            if (current.exists() && !from.exists() && to.isDirectory) {
                from.parentFile!!.mkdirs()
                Files.move(current.toPath(), from.toPath(), StandardCopyOption.ATOMIC_MOVE)
                sync()
            }
            if (!current.exists() && from.isDirectory && to.isDirectory) {
                Files.move(to.toPath(), current.toPath(), StandardCopyOption.ATOMIC_MOVE)
                sync()
            }
            check(current.isDirectory && from.isDirectory && !to.exists()) { "workspace switch needs recovery" }
        }
        atomic(active, ids[1])
        check(journal.delete()) { "workspace commit incomplete" }
    }
    fun select(target: String, legacy: String?) {
        require(valid(target) && (legacy == null || valid(legacy)))
        state.mkdirs()
        recover()
        check(!Files.isSymbolicLink(home.toPath()) && home.isDirectory) { "workspace home unavailable" }
        val previous = readActive() ?: (legacy ?: target).also { atomic(active, it) }
        if (previous == target) return
        for ((index, current) in slots.withIndex()) {
            val from = stored(previous, index); val to = stored(target, index)
            check(!from.exists()) { "active workspace archive already exists" }
            if (!current.exists()) check(current.mkdirs()) { "workspace data unavailable" }
            check(current.isDirectory && !Files.isSymbolicLink(current.toPath())) { "workspace data unavailable" }
            if (!to.exists()) check(to.mkdirs()) { "workspace creation failed" }
            check(to.isDirectory && !Files.isSymbolicLink(to.toPath())) { "workspace archive unavailable" }
        }
        File(stored(target, 0), ".dsh").mkdirs()
        File(stored(target, 0), "workspace").mkdirs()
        atomic(journal, previous + "\n" + target)
        recover()
    }
}
