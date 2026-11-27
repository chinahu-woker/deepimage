package app.deepoperation.mobile.share

import org.junit.Assert.assertEquals
import org.junit.Assert.assertThrows
import org.junit.Test
import java.io.File
import java.nio.file.Files

class SocialShareTest {
    @Test fun onlyUserPreparedCacheFilesCanBeShared() {
        val temp = Files.createTempDirectory("social-publish-").toFile()
        try {
            val root = File(temp, "social-publish").apply { mkdirs() }
            val picture = File(root, "draft-1/image.png").apply { parentFile.mkdirs(); writeBytes(byteArrayOf(1)) }
            val secret = File(temp, "private.txt").apply { writeText("not selected") }
            fun entry(file: File, mime: String = "image/png") = mapOf("path" to file.path, "mime" to mime)
            assertEquals(picture.canonicalFile, SocialShare.checkedFiles(root, listOf(entry(picture))).single().first)
            assertEquals("missing", assertThrows(SocialShare.Failure::class.java) {
                SocialShare.checkedFiles(root, listOf(entry(secret)))
            }.code)
            val link = File(root, "escape.png")
            Files.createSymbolicLink(link.toPath(), secret.toPath())
            assertEquals("missing", assertThrows(SocialShare.Failure::class.java) {
                SocialShare.checkedFiles(root, listOf(entry(link)))
            }.code)
            assertEquals("mixed_media", assertThrows(SocialShare.Failure::class.java) {
                SocialShare.checkedFiles(root, listOf(entry(picture), entry(picture, "video/mp4")))
            }.code)
            assertEquals("unsupported_media", assertThrows(SocialShare.Failure::class.java) {
                SocialShare.checkedFiles(root, listOf(entry(picture, "text/plain")))
            }.code)
        } finally {
            temp.deleteRecursively()
        }
    }
}
