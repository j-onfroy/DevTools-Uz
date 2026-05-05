package uz.devtools.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uz.devtools.dto.TimestampResponse;

import java.time.Instant;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class TimestampServiceTest {

    private TimestampService service;

    @BeforeEach
    void setUp() {
        service = new TimestampService();
    }

    @Test
    void parsesUnixSeconds() {
        // 2026-05-01T07:30:00Z = 1777620600
        TimestampResponse res = service.convert("1777620600", "auto");

        assertTrue(res.isValid());
        assertEquals(1777620600L, res.getUnix());
        assertEquals(1777620600000L, res.getUnixMillis());
        assertEquals("2026-05-01T07:30:00Z", res.getIso());
    }

    @Test
    void parsesUnixMillis() {
        TimestampResponse res = service.convert("1777620600000", "auto");

        assertTrue(res.isValid());
        assertEquals(1777620600L, res.getUnix());
        assertEquals(1777620600000L, res.getUnixMillis());
    }

    @Test
    void parsesIsoStringWithOffset() {
        TimestampResponse res = service.convert("2026-05-01T07:30:00Z", "auto");

        assertTrue(res.isValid());
        assertEquals(1777620600L, res.getUnix());
    }

    @Test
    void emptyValue_usesNow() {
        TimestampResponse res = service.convert("", "auto");

        assertTrue(res.isValid());
        // ozodlik 5 sekund — test slow bo'lsa ham mos kelishi kerak
        long now = Instant.now().getEpochSecond();
        assertTrue(Math.abs(res.getUnix() - now) < 5);
    }

    @Test
    void invalidValue_returnsError() {
        TimestampResponse res = service.convert("salom dunyo", "auto");

        assertFalse(res.isValid());
        assertNotNull(res.getError());
    }

    @Test
    void tashkentTimezoneIsUtcPlus5() {
        // 2026-05-01T07:30:00Z → Toshkentda 12:30
        TimestampResponse res = service.convert("1777620600", "auto");

        assertTrue(res.isValid());
        assertTrue(res.getTashkent().contains("12:30:00"),
                "Toshkent vaqti UTC+5 bo'lishi kerak: " + res.getTashkent());
        assertTrue(res.getTashkent().contains("UTC+5"));
    }

    @Test
    void dayOfWeekInUzbek() {
        // 2026-05-01 — Juma
        TimestampResponse res = service.convert("1777620600", "auto");

        assertTrue(res.isValid());
        assertEquals("Juma", res.getDayOfWeek());
    }

    @Test
    void relative_pastAndFuture() {
        Instant now = Instant.parse("2026-05-01T12:00:00Z");
        // 5 daqiqa oldin
        assertEquals("5 daqiqa oldin",
                service.relative(now.minusSeconds(300), now));
        // 2 soat keyin
        assertEquals("2 soat keyin",
                service.relative(now.plusSeconds(7200), now));
        // hozir
        assertEquals("hozir", service.relative(now, now));
    }
}
