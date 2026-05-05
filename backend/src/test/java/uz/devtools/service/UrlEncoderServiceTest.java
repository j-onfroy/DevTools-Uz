package uz.devtools.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uz.devtools.dto.UrlResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

// UrlEncoderService uchun unit testlar
class UrlEncoderServiceTest {

    private UrlEncoderService service;

    @BeforeEach
    void setUp() {
        service = new UrlEncoderService();
    }

    @Test
    void encode_spaceAndSpecialChars() {
        UrlResponse res = service.encode("hello world & more=1");

        assertTrue(res.isValid());
        assertNotNull(res.getResult());
        // Bo'sh joy '+' bo'lishi va '&' kodlanishi kerak
        assertTrue(res.getResult().contains("+") || res.getResult().contains("%20"));
        assertTrue(res.getResult().contains("%26"), "'&' belgisi kodlanishi kerak");
    }

    @Test
    void encode_uzbekText_utf8Bytes() {
        UrlResponse res = service.encode("Salom");

        assertTrue(res.isValid());
        // ASCII matn — o'zgarmaydi
        assertEquals("Salom", res.getResult());
    }

    @Test
    void decode_simpleEncoded() {
        UrlResponse res = service.decode("hello+world");

        assertTrue(res.isValid());
        assertEquals("hello world", res.getResult());
    }

    @Test
    void decode_percentEncoded() {
        UrlResponse res = service.decode("a%26b%3Dc");

        assertTrue(res.isValid());
        assertEquals("a&b=c", res.getResult());
    }

    @Test
    void roundTrip_specialChars() {
        String original = "https://example.com/?q=salom dunyo&page=1";
        UrlResponse encoded = service.encode(original);
        UrlResponse decoded = service.decode(encoded.getResult());

        assertTrue(encoded.isValid());
        assertTrue(decoded.isValid());
        assertEquals(original, decoded.getResult());
    }
}
