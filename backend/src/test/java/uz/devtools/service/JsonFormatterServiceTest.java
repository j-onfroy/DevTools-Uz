package uz.devtools.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uz.devtools.dto.JsonFormatResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

// JsonFormatterService uchun unit testlar — Spring kontekstisiz ishlaydi
class JsonFormatterServiceTest {

    private JsonFormatterService service;

    @BeforeEach
    void setUp() {
        service = new JsonFormatterService();
    }

    @Test
    void format_validJson_indent2() {
        JsonFormatResponse res = service.format("{\"name\":\"Ali\",\"age\":25}", 2);

        assertTrue(res.isValid());
        assertNull(res.getError());
        assertNotNull(res.getResult());
        // Indent 2 — har bir qator 2 ta probel bilan boshlanishi kerak
        assertTrue(res.getResult().contains("  \"name\""), "Indent 2 ko'rinishi kerak");
        assertTrue(res.getResult().contains("\"Ali\""));
    }

    @Test
    void format_invalidJson_returnsErrorWithLineColumn() {
        JsonFormatResponse res = service.format("{\"name\": \"Ali\",", 2);

        assertFalse(res.isValid());
        assertNull(res.getResult());
        assertNotNull(res.getError());
        // Jackson xato joyini aniqlashi kerak
        assertNotNull(res.getLine());
        assertNotNull(res.getColumn());
    }

    @Test
    void minify_removesWhitespace() {
        String input = "{\n  \"a\": 1,\n  \"b\": [1, 2, 3]\n}";
        JsonFormatResponse res = service.minify(input);

        assertTrue(res.isValid());
        assertEquals("{\"a\":1,\"b\":[1,2,3]}", res.getResult());
    }

    @Test
    void format_indent4_differsFromIndent2() {
        String input = "{\"a\":1}";
        JsonFormatResponse r2 = service.format(input, 2);
        JsonFormatResponse r4 = service.format(input, 4);

        assertTrue(r2.isValid());
        assertTrue(r4.isValid());
        // 4-indent versiyasi ko'proq probel bilan bo'lishi kerak
        assertTrue(r4.getResult().contains("    \"a\""), "Indent 4 ishlamadi");
        assertTrue(r2.getResult().contains("  \"a\""), "Indent 2 ishlamadi");
    }

    @Test
    void validate_validJson_returnsValidWithoutResult() {
        JsonFormatResponse res = service.validate("{\"x\": 1}");

        assertTrue(res.isValid());
        assertNull(res.getResult());
        assertNull(res.getError());
    }

    @Test
    void validate_invalidJson_returnsError() {
        JsonFormatResponse res = service.validate("{not json}");

        assertFalse(res.isValid());
        assertNotNull(res.getError());
    }
}
