package uz.devtools.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uz.devtools.dto.HashResponse;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

// HashService uchun unit testlar — RFC standart hash qiymatlariga taqqoslanadi
class HashServiceTest {

    private HashService service;

    @BeforeEach
    void setUp() {
        service = new HashService();
    }

    @Test
    void md5_helloWorld_knownHash() {
        HashResponse res = service.generate("hello", List.of("MD5"));

        assertTrue(res.isValid());
        // "hello" ning MD5 hash qiymati ma'lum
        assertEquals("5d41402abc4b2a76b9719d911017c592", res.getHashes().get("MD5"));
    }

    @Test
    void sha256_helloWorld_knownHash() {
        HashResponse res = service.generate("hello", List.of("SHA-256"));

        assertTrue(res.isValid());
        assertEquals(
                "2cf24dba5fb0a30e26e83b2ac5b9e29e1b161e5c1fa7425e73043362938b9824",
                res.getHashes().get("SHA-256")
        );
    }

    @Test
    void defaultAlgorithms_returnsFourHashes() {
        HashResponse res = service.generate("test", null);

        assertTrue(res.isValid());
        assertEquals(4, res.getHashes().size());
        assertNotNull(res.getHashes().get("MD5"));
        assertNotNull(res.getHashes().get("SHA-1"));
        assertNotNull(res.getHashes().get("SHA-256"));
        assertNotNull(res.getHashes().get("SHA-512"));
    }

    @Test
    void emptyAlgorithmsList_usesDefaults() {
        HashResponse res = service.generate("test", List.of());

        assertTrue(res.isValid());
        assertEquals(4, res.getHashes().size());
    }

    @Test
    void unsupportedAlgorithm_returnsError() {
        HashResponse res = service.generate("test", List.of("RIPEMD-160"));

        assertFalse(res.isValid());
        assertNotNull(res.getError());
    }

    @Test
    void emptyString_stillProducesHash() {
        HashResponse res = service.generate("", List.of("MD5"));

        assertTrue(res.isValid());
        // Bo'sh string ning MD5 — d41d8cd98f00b204e9800998ecf8427e
        assertEquals("d41d8cd98f00b204e9800998ecf8427e", res.getHashes().get("MD5"));
    }

    @Test
    void hexFormat_lowercaseAndCorrectLength() {
        HashResponse res = service.generate("abc", List.of("SHA-1", "SHA-256", "SHA-512"));

        assertTrue(res.isValid());
        // SHA-1 = 40 hex, SHA-256 = 64 hex, SHA-512 = 128 hex
        assertEquals(40, res.getHashes().get("SHA-1").length());
        assertEquals(64, res.getHashes().get("SHA-256").length());
        assertEquals(128, res.getHashes().get("SHA-512").length());
        // Hammasi kichik harfli bo'lsin
        for (String hash : res.getHashes().values()) {
            assertEquals(hash.toLowerCase(), hash, "Hash kichik harfli bo'lishi kerak");
        }
    }
}
