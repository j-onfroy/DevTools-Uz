package uz.devtools.service;

import org.springframework.stereotype.Service;
import uz.devtools.dto.Base64Response;

import java.nio.charset.StandardCharsets;
import java.util.Base64;

// Base64 encode/decode — standart va URL-safe variantlari.
// Java standart kutubxonasidagi java.util.Base64 ishlatiladi.
@Service
public class Base64Service {

    // Standart Base64 encode — UTF-8 baytlar uchun
    public Base64Response encode(String text) {
        byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
        String result = Base64.getEncoder().encodeToString(bytes);
        return Base64Response.ok(result);
    }

    // Standart Base64 decode — natija UTF-8 string sifatida qaytadi
    public Base64Response decode(String encoded) {
        try {
            byte[] bytes = Base64.getDecoder().decode(encoded);
            return Base64Response.ok(new String(bytes, StandardCharsets.UTF_8));
        } catch (IllegalArgumentException ex) {
            return Base64Response.error("Noto'g'ri Base64 matn: " + ex.getMessage());
        }
    }

    // URL-safe encode — '+' va '/' o'rniga '-' va '_' qo'yiladi, padding olib tashlanadi
    public Base64Response encodeUrl(String text) {
        byte[] bytes = text.getBytes(StandardCharsets.UTF_8);
        String result = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);
        return Base64Response.ok(result);
    }

    // URL-safe decode
    public Base64Response decodeUrl(String encoded) {
        try {
            byte[] bytes = Base64.getUrlDecoder().decode(encoded);
            return Base64Response.ok(new String(bytes, StandardCharsets.UTF_8));
        } catch (IllegalArgumentException ex) {
            return Base64Response.error("Noto'g'ri URL-safe Base64 matn: " + ex.getMessage());
        }
    }
}
