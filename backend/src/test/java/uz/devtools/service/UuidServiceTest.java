package uz.devtools.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uz.devtools.dto.UuidResponse;

import java.util.HashSet;
import java.util.Set;
import java.util.regex.Pattern;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

// UuidService uchun unit testlar
class UuidServiceTest {

    private UuidService service;

    // Standart UUID format: 8-4-4-4-12 hex
    private static final Pattern UUID_PATTERN =
            Pattern.compile("^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$");

    @BeforeEach
    void setUp() {
        service = new UuidService();
    }

    @Test
    void v4_generatesValidUniqueUuids() {
        UuidResponse res = service.generate(10, "v4", false, true);

        assertTrue(res.isValid());
        assertEquals(10, res.getUuids().size());

        Set<String> seen = new HashSet<>(res.getUuids());
        assertEquals(10, seen.size(), "v4 UUID lar takrorlanmasligi kerak");

        for (String u : res.getUuids()) {
            assertTrue(UUID_PATTERN.matcher(u).matches(),
                    "UUID format noto'g'ri: " + u);
            // v4 — 3-blokning birinchi belgisi "4" bo'lishi kerak
            assertEquals('4', u.charAt(14), "v4 UUID 14-belgida 4 bo'lishi kerak");
        }
    }

    @Test
    void v1_generatesTimeBasedUuids() {
        UuidResponse res = service.generate(5, "v1", false, true);

        assertTrue(res.isValid());
        assertEquals(5, res.getUuids().size());
        for (String u : res.getUuids()) {
            assertTrue(UUID_PATTERN.matcher(u).matches());
            // v1 — 14-belgida "1"
            assertEquals('1', u.charAt(14));
        }
    }

    @Test
    void nil_returnsAllZeroes() {
        UuidResponse res = service.generate(3, "nil", false, true);

        assertTrue(res.isValid());
        assertEquals(3, res.getUuids().size());
        for (String u : res.getUuids()) {
            assertEquals("00000000-0000-0000-0000-000000000000", u);
        }
    }

    @Test
    void uppercase_andNoHyphens_formatting() {
        UuidResponse res = service.generate(1, "v4", true, false);

        assertTrue(res.isValid());
        String u = res.getUuids().get(0);
        assertFalse(u.contains("-"), "Tirelar bo'lmasligi kerak");
        assertEquals(32, u.length(), "Tiresiz UUID 32 belgi bo'ladi");
        assertEquals(u.toUpperCase(), u, "Hammasi katta harf bo'lishi kerak");
    }

    @Test
    void invalidVersion_returnsError() {
        UuidResponse res = service.generate(5, "v7", false, true);

        assertFalse(res.isValid());
        assertTrue(res.getError().contains("v7"));
    }

    @Test
    void invalidCount_returnsError() {
        UuidResponse res = service.generate(0, "v4", false, true);

        assertFalse(res.isValid());
    }
}
