package uz.devtools.service;

import org.springframework.stereotype.Service;
import uz.devtools.dto.UuidResponse;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

// UUID Generator — v4 (random), v1 (time-based), nil
// v4 uchun Java'ning UUID.randomUUID(), v1 uchun custom implementatsiya
@Service
public class UuidService {

    private static final String NIL_UUID = "00000000-0000-0000-0000-000000000000";

    // v1 uchun — node ID (random qilib generatsiya qilamiz, MAC addressdan emas)
    private final SecureRandom random = new SecureRandom();
    private final long nodeId;

    public UuidService() {
        // RFC 4122 ga ko'ra multicast bit'ni 1 qilamiz (real MAC bilan to'qnashmasin)
        long n = random.nextLong() & 0x0000FFFFFFFFFFFFL;
        this.nodeId = n | 0x0000010000000000L;
    }

    public UuidResponse generate(int count, String version, boolean uppercase, boolean hyphens) {
        if (count < 1 || count > 100) {
            return UuidResponse.error("count 1 dan 100 gacha bo'lishi kerak");
        }
        String v = version == null ? "v4" : version.toLowerCase();
        List<String> result = new ArrayList<>(count);

        for (int i = 0; i < count; i++) {
            String uuid;
            switch (v) {
                case "v4":
                    uuid = UUID.randomUUID().toString();
                    break;
                case "v1":
                    uuid = generateV1();
                    break;
                case "nil":
                    uuid = NIL_UUID;
                    break;
                default:
                    return UuidResponse.error("Qo'llab-quvvatlanmaydigan versiya: " + version);
            }
            uuid = format(uuid, uppercase, hyphens);
            result.add(uuid);
        }
        return UuidResponse.ok(result);
    }

    // RFC 4122 v1 — vaqtga asoslangan UUID
    // Format: time_low(8) - time_mid(4) - (version|time_hi)(4) - clock_seq(4) - node(12)
    private String generateV1() {
        // 100-nanosecond intervals from 1582-10-15 to 1970-01-01
        long gregorianStart = 0x01B21DD213814000L;
        long timestamp = (System.currentTimeMillis() * 10_000L) + gregorianStart;

        long timeLow = timestamp & 0xFFFFFFFFL;
        long timeMid = (timestamp >> 32) & 0xFFFFL;
        long timeHi = (timestamp >> 48) & 0x0FFFL;
        // version 1 ni yuqori 4 bitga qo'yamiz
        long timeHiAndVersion = timeHi | 0x1000L;

        // clock_seq — random + variant bit'lari (RFC: 10xx xxxx)
        int clockSeq = (random.nextInt() & 0x3FFF) | 0x8000;

        return String.format("%08x-%04x-%04x-%04x-%012x",
                timeLow, timeMid, timeHiAndVersion, clockSeq, nodeId);
    }

    private String format(String uuid, boolean uppercase, boolean hyphens) {
        String s = hyphens ? uuid : uuid.replace("-", "");
        return uppercase ? s.toUpperCase() : s.toLowerCase();
    }
}
