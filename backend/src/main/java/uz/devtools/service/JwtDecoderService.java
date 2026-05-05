package uz.devtools.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import uz.devtools.dto.JwtDecodeResponse;

import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.Instant;
import java.util.Base64;
import java.util.Map;

// JWT Decoder — token'ni 3 qismga bo'lib, header va payload'ni JSON sifatida qaytaradi.
// Signature faqat ko'rsatiladi, kalit bilan tekshirish bu service'da qilinmaydi.
@Service
public class JwtDecoderService {

    private final ObjectMapper mapper = new ObjectMapper();
    private static final TypeReference<Map<String, Object>> MAP_TYPE = new TypeReference<>() {};

    public JwtDecodeResponse decode(String token) {
        if (token == null || token.isBlank()) {
            return JwtDecodeResponse.error("Token bo'sh");
        }
        String trimmed = token.trim();
        // "Bearer " prefiksini kesib tashlaymiz, agar bo'lsa
        if (trimmed.regionMatches(true, 0, "Bearer ", 0, 7)) {
            trimmed = trimmed.substring(7).trim();
        }

        String[] parts = trimmed.split("\\.", -1);
        if (parts.length != 3) {
            return JwtDecodeResponse.error(
                    "JWT 3 qismdan iborat bo'lishi kerak (header.payload.signature). "
                            + "Topilgan qismlar soni: " + parts.length);
        }

        Map<String, Object> header;
        Map<String, Object> payload;
        try {
            header = parseJsonPart(parts[0]);
        } catch (Exception ex) {
            return JwtDecodeResponse.error("Header'ni o'qib bo'lmadi: " + ex.getMessage());
        }
        try {
            payload = parseJsonPart(parts[1]);
        } catch (Exception ex) {
            return JwtDecodeResponse.error("Payload'ni o'qib bo'lmadi: " + ex.getMessage());
        }

        JwtDecodeResponse r = new JwtDecodeResponse();
        r.setValid(true);
        r.setHeader(header);
        r.setPayload(payload);
        r.setSignature(parts[2]);
        r.setAlgorithm(stringClaim(header, "alg"));
        r.setType(stringClaim(header, "typ"));

        Long iat = numericClaim(payload, "iat");
        Long exp = numericClaim(payload, "exp");
        Long nbf = numericClaim(payload, "nbf");
        r.setIssuedAt(iat);
        r.setExpiresAt(exp);
        r.setNotBefore(nbf);
        r.setIssuer(stringClaim(payload, "iss"));
        r.setSubject(stringClaim(payload, "sub"));
        r.setAudience(payload.get("aud"));
        r.setJti(stringClaim(payload, "jti"));

        long nowSec = Instant.now().getEpochSecond();
        if (exp != null) {
            r.setExpired(exp < nowSec);
            r.setExpiresIn(relative(exp, nowSec));
        }
        return r;
    }

    private Map<String, Object> parseJsonPart(String base64UrlPart) throws JsonProcessingException {
        // JWT URL-safe Base64 ishlatadi, padding'siz — Java decoder o'zi tushunadi
        byte[] bytes = Base64.getUrlDecoder().decode(base64UrlPart);
        String json = new String(bytes, StandardCharsets.UTF_8);
        return mapper.readValue(json, MAP_TYPE);
    }

    private String stringClaim(Map<String, Object> map, String key) {
        Object v = map.get(key);
        return v == null ? null : v.toString();
    }

    private Long numericClaim(Map<String, Object> map, String key) {
        Object v = map.get(key);
        if (v instanceof Number) {
            return ((Number) v).longValue();
        }
        if (v instanceof String) {
            try {
                return Long.parseLong((String) v);
            } catch (NumberFormatException ignore) {
                return null;
            }
        }
        return null;
    }

    // O'zbekcha nisbiy vaqt — TimestampService ga o'xshash, ammo bu yerda mustaqil
    String relative(long targetSec, long nowSec) {
        Duration d = Duration.ofSeconds(targetSec - nowSec);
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
