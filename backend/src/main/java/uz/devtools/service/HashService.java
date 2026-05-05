package uz.devtools.service;

import org.springframework.stereotype.Service;
import uz.devtools.dto.HashResponse;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;

// Hash Generator — kiritilgan matn uchun har xil cryptographic hash'larni hisoblaydi.
// Java standart MessageDigest ishlatiladi.
@Service
public class HashService {

    // Foydalanuvchi algoritm tanlamasa shu 4 tasi ishlatiladi
    public static final List<String> DEFAULT_ALGORITHMS =
            List.of("MD5", "SHA-1", "SHA-256", "SHA-512");

    // Front-end faqat shu algoritmlardan birini so'rashi mumkin (xavfsizlik uchun whitelist)
    private static final Set<String> ALLOWED =
            Set.of("MD5", "SHA-1", "SHA-256", "SHA-384", "SHA-512");

    public HashResponse generate(String text, List<String> requested) {
        List<String> algorithms = (requested == null || requested.isEmpty())
                ? DEFAULT_ALGORITHMS
                : requested;

        Map<String, String> result = new LinkedHashMap<>();
        for (String algo : algorithms) {
            String upper = algo == null ? "" : algo.toUpperCase();
            if (!ALLOWED.contains(upper)) {
                return HashResponse.error("Qo'llab-quvvatlanmaydigan algoritm: " + algo);
            }
            try {
                MessageDigest digest = MessageDigest.getInstance(upper);
                byte[] hash = digest.digest(text.getBytes(StandardCharsets.UTF_8));
                result.put(upper, toHex(hash));
            } catch (NoSuchAlgorithmException ex) {
                return HashResponse.error("Algoritm topilmadi: " + upper);
            }
        }
        return HashResponse.ok(result);
    }

    // Bayt massivni kichik harfli hex string'ga o'giradi
    private String toHex(byte[] bytes) {
        StringBuilder sb = new StringBuilder(bytes.length * 2);
        for (byte b : bytes) {
            sb.append(String.format("%02x", b));
        }
        return sb.toString();
    }
}
