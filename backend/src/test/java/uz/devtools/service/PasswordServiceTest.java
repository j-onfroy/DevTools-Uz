package uz.devtools.service;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import uz.devtools.dto.PasswordResponse;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

class PasswordServiceTest {

    private PasswordService service;

    @BeforeEach
    void setUp() {
        service = new PasswordService();
    }

    @Test
    void generatesRequestedLengthAndCount() {
        PasswordResponse res = service.generate(16, true, true, true, true, false, 5);

        assertTrue(res.isValid());
        assertEquals(5, res.getPasswords().size());
        for (String p : res.getPasswords()) {
            assertEquals(16, p.length());
        }
    }

    @Test
    void allCharsetsPresentInLongPassword() {
        PasswordResponse res = service.generate(20, true, true, true, true, false, 1);

        assertTrue(res.isValid());
        String p = res.getPasswords().get(0);
        // Har bir charset'dan kamida bitta belgi bo'lishi kerak
        assertTrue(p.matches(".*[A-Z].*"), "Katta harf bo'lishi kerak: " + p);
        assertTrue(p.matches(".*[a-z].*"), "Kichik harf bo'lishi kerak: " + p);
        assertTrue(p.matches(".*\\d.*"), "Raqam bo'lishi kerak: " + p);
        assertTrue(p.matches(".*[^A-Za-z0-9].*"), "Symbol bo'lishi kerak: " + p);
    }

    @Test
    void excludeAmbiguous_doesNotContainAmbiguousChars() {
        PasswordResponse res = service.generate(50, true, true, true, false, true, 1);

        assertTrue(res.isValid());
        String p = res.getPasswords().get(0);
        for (char c : "0O1lI|`".toCharArray()) {
            assertFalse(p.indexOf(c) >= 0, "Adashtiruvchi belgi topildi: " + c + " in " + p);
        }
    }

    @Test
    void noCharsetsSelected_returnsError() {
        PasswordResponse res = service.generate(16, false, false, false, false, false, 1);

        assertFalse(res.isValid());
        assertNotNull(res.getError());
    }

    @Test
    void invalidLength_returnsError() {
        PasswordResponse res = service.generate(2, true, true, true, true, false, 1);

        assertFalse(res.isValid());
    }

    @Test
    void strengthHeuristic_classifies() {
        // Faqat lowercase, qisqa — weak
        PasswordResponse weak = service.generate(8, false, true, false, false, false, 1);
        assertTrue(weak.isValid());
        assertEquals("weak", weak.getStrength());

        // Hammasi yoqilgan, uzun — very strong
        PasswordResponse strong = service.generate(20, true, true, true, true, false, 1);
        assertTrue(strong.isValid());
        assertEquals("very_strong", strong.getStrength());
    }
}
