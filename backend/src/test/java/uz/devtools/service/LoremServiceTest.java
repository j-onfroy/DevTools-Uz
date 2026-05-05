package uz.devtools.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uz.devtools.dto.LoremResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class LoremServiceTest {

    private LoremService service;

    @BeforeEach
    void setUp() {
        service = new LoremService();
    }

    @Test
    void generatesRequestedParagraphCount() {
        LoremResponse res = service.generate("paragraphs", 3, "lorem", true);

        assertTrue(res.isValid());
        assertEquals(3, res.getParagraphCount());
        assertNotNull(res.getText());
        assertTrue(res.getText().startsWith("Lorem ipsum"),
                "startWithLorem=true bo'lganda klassik boshlanish kerak: " + res.getText());
    }

    @Test
    void generatesExactWordCount() {
        LoremResponse res = service.generate("words", 10, "lorem", false);

        assertTrue(res.isValid());
        assertEquals(10, res.getWordCount());
        // 10 ta so'z 9 ta probel bilan ajratilgan
        String[] tokens = res.getText().split("\\s+");
        assertEquals(10, tokens.length);
    }

    @Test
    void uzbekModeContainsNoLatinLoremWords() {
        LoremResponse res = service.generate("paragraphs", 5, "uzbek", false);

        assertTrue(res.isValid());
        String text = res.getText().toLowerCase();
        // Klassik Lorem ipsum lotincha so'zlari bo'lmasligi kerak
        for (String latin : new String[]{"lorem", "ipsum", "dolor", "consectetur", "adipiscing"}) {
            assertFalse(text.contains(latin),
                    "O'zbek rejimida lotincha so'z topildi: " + latin + " in " + text);
        }
    }

    @Test
    void characterAndWordCountAreConsistent() {
        LoremResponse res = service.generate("sentences", 5, "lorem", false);

        assertTrue(res.isValid());
        assertEquals(res.getText().length(), res.getCharacterCount());
        assertEquals(res.getText().trim().split("\\s+").length, res.getWordCount());
    }

    @Test
    void invalidCount_returnsError() {
        LoremResponse res = service.generate("paragraphs", 0, "lorem", true);

        assertFalse(res.isValid());
        assertNotNull(res.getError());
    }

    @Test
    void unknownType_returnsError() {
        LoremResponse res = service.generate("songs", 3, "lorem", true);

        assertFalse(res.isValid());
        assertNotNull(res.getError());
    }
}
