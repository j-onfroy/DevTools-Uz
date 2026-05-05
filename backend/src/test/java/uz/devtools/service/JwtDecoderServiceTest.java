package uz.devtools.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uz.devtools.dto.JwtDecodeResponse;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class JwtDecoderServiceTest {

    private JwtDecoderService service;

    // Standart jwt.io demo token'i — Jane Doe, sub=1234567890
    private static final String DEMO_TOKEN =
            "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9"
                    + ".eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkphbmUgRG9lIiwiaWF0IjoxNTE2MjM5MDIyfQ"
                    + ".SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c";

    @BeforeEach
    void setUp() {
        service = new JwtDecoderService();
    }

    @Test
    void decodesValidDemoToken() {
        JwtDecodeResponse res = service.decode(DEMO_TOKEN);

        assertTrue(res.isValid());
        assertEquals("HS256", res.getAlgorithm());
        assertEquals("JWT", res.getType());
        assertEquals("1234567890", res.getSubject());
        assertEquals("Jane Doe", res.getPayload().get("name"));
        assertEquals(1516239022L, res.getIssuedAt());
        assertEquals("SflKxwRJSMeKKF2QT4fwpMeJf36POk6yJV_adQssw5c", res.getSignature());
    }

    @Test
    void detectsExpiredToken() {
        // exp = 1 (1970-yil) — albatta o'tgan
        String token = buildToken("{\"alg\":\"HS256\"}", "{\"exp\":1}");

        JwtDecodeResponse res = service.decode(token);

        assertTrue(res.isValid());
        assertTrue(res.isExpired(), "exp 1970 — token muddati tugagan bo'lishi kerak");
        assertNotNull(res.getExpiresIn());
        assertTrue(res.getExpiresIn().contains("oldin"),
                "Past time bo'lishi kerak: " + res.getExpiresIn());
    }

    @Test
    void notExpiredWhenExpInFuture() {
        long future = System.currentTimeMillis() / 1000 + 3600;
        String token = buildToken("{\"alg\":\"HS256\"}", "{\"exp\":" + future + "}");

        JwtDecodeResponse res = service.decode(token);

        assertTrue(res.isValid());
        assertFalse(res.isExpired());
        assertTrue(res.getExpiresIn().contains("keyin"),
                "Kelgusi vaqt bo'lishi kerak: " + res.getExpiresIn());
    }

    @Test
    void invalidFormat_returnsError() {
        // Faqat 2 qism
        JwtDecodeResponse res = service.decode("aaa.bbb");

        assertFalse(res.isValid());
        assertNotNull(res.getError());
    }

    @Test
    void malformedPayloadJson_returnsError() {
        // Header to'g'ri, lekin payload — Base64URL'ga to'g'ri kodlangan, lekin yaroqsiz JSON
        String header = base64Url("{\"alg\":\"HS256\"}");
        String badPayload = base64Url("not-json-at-all");
        String token = header + "." + badPayload + ".sig";

        JwtDecodeResponse res = service.decode(token);

        assertFalse(res.isValid());
        assertNotNull(res.getError());
    }

    @Test
    void allStandardClaimsParsed() {
        String json = "{"
                + "\"iss\":\"my-issuer\","
                + "\"sub\":\"user-123\","
                + "\"aud\":[\"api1\",\"api2\"],"
                + "\"exp\":2000000000,"
                + "\"iat\":1500000000,"
                + "\"nbf\":1500000000,"
                + "\"jti\":\"abc-xyz\""
                + "}";
        String token = buildToken("{\"alg\":\"RS256\",\"typ\":\"JWT\"}", json);

        JwtDecodeResponse res = service.decode(token);

        assertTrue(res.isValid());
        assertEquals("my-issuer", res.getIssuer());
        assertEquals("user-123", res.getSubject());
        assertEquals(2000000000L, res.getExpiresAt());
        assertEquals(1500000000L, res.getIssuedAt());
        assertEquals(1500000000L, res.getNotBefore());
        assertEquals("abc-xyz", res.getJti());
        assertNotNull(res.getAudience());
    }

    @Test
    void bearerPrefixIsStripped() {
        JwtDecodeResponse res = service.decode("Bearer " + DEMO_TOKEN);

        assertTrue(res.isValid());
        assertEquals("Jane Doe", res.getPayload().get("name"));
    }

    @Test
    void blankToken_returnsError() {
        JwtDecodeResponse res = service.decode("   ");

        assertFalse(res.isValid());
        assertNull(res.getHeader());
    }

    // Helpers — ixtiyoriy header/payload JSON'dan Base64URL token quradi
    private String buildToken(String headerJson, String payloadJson) {
        return base64Url(headerJson) + "." + base64Url(payloadJson) + ".sig";
    }

    private String base64Url(String s) {
        return Base64.getUrlEncoder().withoutPadding()
                .encodeToString(s.getBytes(StandardCharsets.UTF_8));
    }
}
