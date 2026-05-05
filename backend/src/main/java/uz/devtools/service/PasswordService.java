package uz.devtools.service;

import org.springframework.stereotype.Service;
import uz.devtools.dto.PasswordResponse;

import java.security.SecureRandom;
import java.util.ArrayList;
import java.util.List;

// Password Generator — SecureRandom asosida tasodifiy parol yaratadi.
// Foydalanuvchi tanlagan har bir charset'dan kamida bitta belgi bo'lishini ta'minlaydi.
@Service
public class PasswordService {

    private static final String UPPERCASE_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
    private static final String LOWERCASE_CHARS = "abcdefghijklmnopqrstuvwxyz";
    private static final String NUMBER_CHARS = "0123456789";
    private static final String SYMBOL_CHARS = "!@#$%^&*()-_=+[]{};:,.<>?/";

    // 0, O, 1, l, I, |, ` — adashtiruvchi belgilar
    private static final String AMBIGUOUS_CHARS = "0O1lI|`";

    private final SecureRandom random = new SecureRandom();

    public PasswordResponse generate(int length, boolean upper, boolean lower,
                                      boolean numbers, boolean symbols,
                                      boolean excludeAmbiguous, int count) {
        if (length < 4 || length > 128) {
            return PasswordResponse.error("length 4 dan 128 gacha bo'lishi kerak");
        }
        if (count < 1 || count > 20) {
            return PasswordResponse.error("count 1 dan 20 gacha bo'lishi kerak");
        }

        // Tanlangan charset'larni yig'amiz, har birini alohida saqlaymiz (kafolatli belgi uchun)
        List<String> charsets = new ArrayList<>();
        if (upper) charsets.add(filterAmbiguous(UPPERCASE_CHARS, excludeAmbiguous));
        if (lower) charsets.add(filterAmbiguous(LOWERCASE_CHARS, excludeAmbiguous));
        if (numbers) charsets.add(filterAmbiguous(NUMBER_CHARS, excludeAmbiguous));
        if (symbols) charsets.add(filterAmbiguous(SYMBOL_CHARS, excludeAmbiguous));

        if (charsets.isEmpty()) {
            return PasswordResponse.error("Kamida bitta charset tanlang");
        }
        if (charsets.size() > length) {
            return PasswordResponse.error("Length tanlangan charset'lardan kichik bo'lmasligi kerak");
        }

        // Hammasini birlashtirilgan pool — qolgan belgilar shu yerdan olinadi
        StringBuilder poolBuilder = new StringBuilder();
        for (String s : charsets) poolBuilder.append(s);
        String pool = poolBuilder.toString();
        if (pool.isEmpty()) {
            return PasswordResponse.error("Belgi to'plami bo'sh — Adashtiruvchi belgilar opsiyasini o'chiring");
        }

        List<String> passwords = new ArrayList<>(count);
        for (int i = 0; i < count; i++) {
            passwords.add(generateOne(length, charsets, pool));
        }

        String strength = strengthOf(length, charsets.size());
        return PasswordResponse.ok(passwords, strength);
    }

    private String generateOne(int length, List<String> charsets, String pool) {
        char[] result = new char[length];

        // Har bir tanlangan charset'dan kafolatli bitta belgi qo'shamiz
        for (int i = 0; i < charsets.size(); i++) {
            String set = charsets.get(i);
            result[i] = set.charAt(random.nextInt(set.length()));
        }
        // Qolgan joylarni umumiy pool'dan to'ldiramiz
        for (int i = charsets.size(); i < length; i++) {
            result[i] = pool.charAt(random.nextInt(pool.length()));
        }
        // Fisher–Yates aralashtirish — kafolatli belgilar boshda turmasligi uchun
        for (int i = result.length - 1; i > 0; i--) {
            int j = random.nextInt(i + 1);
            char tmp = result[i];
            result[i] = result[j];
            result[j] = tmp;
        }
        return new String(result);
    }

    private String filterAmbiguous(String chars, boolean exclude) {
        if (!exclude) return chars;
        StringBuilder sb = new StringBuilder();
        for (char c : chars.toCharArray()) {
            if (AMBIGUOUS_CHARS.indexOf(c) < 0) sb.append(c);
        }
        return sb.toString();
    }

    // Oddiy strength heuristic — uzunlik va xilma-xillikka qarab
    private String strengthOf(int length, int charsetCount) {
        int score = 0;
        if (length >= 8) score++;
        if (length >= 12) score++;
        if (length >= 20) score++;
        if (charsetCount >= 2) score++;
        if (charsetCount >= 3) score++;
        if (charsetCount >= 4) score++;

        if (score <= 2) return "weak";
        if (score <= 3) return "medium";
        if (score <= 4) return "strong";
        return "very_strong";
    }
}
