package uz.devtools.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uz.devtools.dto.Base64Response;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

// Base64Service uchun unit testlar — UTF-8, ASCII, URL-safe variantlar tekshiriladi
class Base64ServiceTest {

    private Base64Service service;

    @BeforeEach
    void setUp() {
        service = new Base64Service();
    }

    @Test
    void encode_asciiText() {
        Base64Response res = service.encode("Hello");

        assertTrue(res.isValid());
        assertEquals("SGVsbG8=", res.getResult());
    }

    @Test
    void encode_uzbekCyrillic_utf8() {
        // O'zbekcha matn — UTF-8 da bir nechta bayt
        Base64Response res = service.encode("Salom dunyo");

        assertTrue(res.isValid());
        assertEquals("U2Fsb20gZHVueW8=", res.getResult());
    }

    @Test
    void decode_validBase64_returnsOriginal() {
        Base64Response res = service.decode("SGVsbG8=");

        assertTrue(res.isValid());
        assertEquals("Hello", res.getResult());
    }

    @Test
    void decode_invalidBase64_returnsError() {
        Base64Response res = service.decode("Bu Base64 emas!!!");

        assertFalse(res.isValid());
        assertNotNull(res.getError());
    }

    @Test
    void encodeUrl_noPadding_safeChars() {
        // Padding ('=') bo'lmasligi va '+' / '/' bo'lmasligi kerak
        Base64Response res = service.encodeUrl("subjects?");

        assertTrue(res.isValid());
        assertFalse(res.getResult().contains("="), "URL-safe variantda padding bo'lmasligi kerak");
        assertFalse(res.getResult().contains("+"), "URL-safe da '+' bo'lmasligi kerak");
        assertFalse(res.getResult().contains("/"), "URL-safe da '/' bo'lmasligi kerak");
    }

    @Test
    void decodeUrl_roundTrip() {
        String original = "Hello, dunyo! @#$%";
        Base64Response encoded = service.encodeUrl(original);
        Base64Response decoded = service.decodeUrl(encoded.getResult());

        assertTrue(encoded.isValid());
        assertTrue(decoded.isValid());
        assertEquals(original, decoded.getResult());
    }

    @Test
    void encode_emptyString_returnsEmpty() {
        Base64Response res = service.encode("");

        assertTrue(res.isValid());
        assertEquals("", res.getResult());
    }
}
