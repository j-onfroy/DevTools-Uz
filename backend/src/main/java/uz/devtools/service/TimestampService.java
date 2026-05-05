package uz.devtools.service;

import org.springframework.stereotype.Service;
import uz.devtools.dto.TimestampResponse;

import java.time.DayOfWeek;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDateTime;
import java.time.OffsetDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.time.format.DateTimeFormatter;
import java.time.format.DateTimeParseException;

// Timestamp Converter — Unix sec/ms yoki ISO string'ni har xil ko'rinishlarda qaytaradi.
@Service
public class TimestampService {

    private static final ZoneId TASHKENT = ZoneId.of("Asia/Tashkent");

    // Wed, 01 May 2026 07:30:00 GMT — RFC 1123 ga yaqin
    private static final DateTimeFormatter RFC_FORMAT =
            DateTimeFormatter.ofPattern("EEE, dd MMM uuuu HH:mm:ss 'GMT'").withZone(ZoneOffset.UTC);

    private static final DateTimeFormatter TASHKENT_FORMAT =
            DateTimeFormatter.ofPattern("uuuu-MM-dd HH:mm:ss");

    public TimestampResponse convert(String value, String mode) {
        Instant instant;
        try {
            if (value == null || value.isBlank()) {
                instant = Instant.now();
            } else {
                instant = parseInstant(value.trim(), mode == null ? "auto" : mode);
            }
        } catch (DateTimeParseException ex) {
            return TimestampResponse.error("Vaqtni o'qib bo'lmadi: " + ex.getMessage());
        } catch (NumberFormatException ex) {
            return TimestampResponse.error("Raqamli timestamp noto'g'ri: " + ex.getMessage());
        } catch (Exception ex) {
            return TimestampResponse.error("Kutilmagan format");
        }

        TimestampResponse r = new TimestampResponse();
        r.setValid(true);
        r.setUnix(instant.getEpochSecond());
        r.setUnixMillis(instant.toEpochMilli());
        r.setIso(instant.toString());
        r.setUtc(RFC_FORMAT.format(instant));

        ZonedDateTime tashkentZdt = instant.atZone(TASHKENT);
        r.setLocal(tashkentZdt.toLocalDateTime().format(DateTimeFormatter.ISO_LOCAL_DATE_TIME));
        // Toshkent UTC+5 — har doim shunday
        r.setTashkent(tashkentZdt.format(TASHKENT_FORMAT) + " (UTC+5)");

        r.setDayOfWeek(uzbekDayOfWeek(tashkentZdt.getDayOfWeek()));
        r.setRelative(relative(instant, Instant.now()));
        return r;
    }

    // value formatiga qarab Instant qaytaradi.
    private Instant parseInstant(String value, String mode) {
        // Mode'larga e'tibor beramiz: toUnix — sana → epoch, toHuman — epoch → sana
        // Lekin amaliyotda har ikki yo'l ham ishlaydi, chunki natija bir xil ko'p formatda qaytariladi.
        if ("toUnix".equalsIgnoreCase(mode)) {
            return parseHumanDate(value);
        }
        if ("toHuman".equalsIgnoreCase(mode)) {
            return parseEpochNumber(value);
        }
        // auto
        // Sof raqam bo'lsa — epoch
        if (value.matches("-?\\d+")) {
            return parseEpochNumber(value);
        }
        return parseHumanDate(value);
    }

    private Instant parseEpochNumber(String value) {
        long n = Long.parseLong(value);
        // Heuristic: > 10^12 bo'lsa millisekund, aks holda sekund.
        // (3000-yilgacha sec qiymati ~3.2*10^10, ms ~10^13)
        if (Math.abs(n) >= 1_000_000_000_000L) {
            return Instant.ofEpochMilli(n);
        }
        return Instant.ofEpochSecond(n);
    }

    private Instant parseHumanDate(String value) {
        // Avval ISO 8601 (offset bilan) urinib ko'ramiz — "2026-05-01T07:30:00Z" yoki "+05:00"
        try {
            return OffsetDateTime.parse(value).toInstant();
        } catch (DateTimeParseException ignore) {
            // pastroqdagi formatlarni urinib ko'ramiz
        }
        // Offset'siz — Toshkent timezone'da deb qabul qilamiz
        try {
            LocalDateTime ldt = LocalDateTime.parse(value);
            return ldt.atZone(TASHKENT).toInstant();
        } catch (DateTimeParseException ignore) {
            // pastroqdagi
        }
        // "uuuu-MM-dd HH:mm:ss" varianti
        try {
            DateTimeFormatter f = DateTimeFormatter.ofPattern("uuuu-MM-dd HH:mm:ss");
            LocalDateTime ldt = LocalDateTime.parse(value, f);
            return ldt.atZone(TASHKENT).toInstant();
        } catch (DateTimeParseException ignore) {
            // pastroqdagi
        }
        // "uuuu-MM-dd" — soat 00:00 Toshkent
        DateTimeFormatter f = DateTimeFormatter.ofPattern("uuuu-MM-dd");
        LocalDateTime ldt = java.time.LocalDate.parse(value, f).atStartOfDay();
        return ldt.atZone(TASHKENT).toInstant();
    }

    // O'zbekcha hafta kuni
    private String uzbekDayOfWeek(DayOfWeek dow) {
        switch (dow) {
            case MONDAY: return "Dushanba";
            case TUESDAY: return "Seshanba";
            case WEDNESDAY: return "Chorshanba";
            case THURSDAY: return "Payshanba";
            case FRIDAY: return "Juma";
            case SATURDAY: return "Shanba";
            case SUNDAY: return "Yakshanba";
            default: return dow.name();
        }
    }

    // O'zbekcha nisbiy vaqt — "5 daqiqa oldin", "2 kun keyin"
    String relative(Instant target, Instant now) {
        Duration d = Duration.between(now, target);
        long seconds = d.getSeconds();
        boolean future = seconds > 0;
        long abs = Math.abs(seconds);

        String suffix = future ? " keyin" : " oldin";

        if (abs < 5) return "hozir";
        if (abs < 60) return abs + " soniya" + suffix;
        if (abs < 3600) return (abs / 60) + " daqiqa" + suffix;
        if (abs < 86400) return (abs / 3600) + " soat" + suffix;
        if (abs < 86400L * 30) return (abs / 86400) + " kun" + suffix;
        if (abs < 86400L * 365) return (abs / (86400L * 30)) + " oy" + suffix;
        return (abs / (86400L * 365)) + " yil" + suffix;
    }
}
