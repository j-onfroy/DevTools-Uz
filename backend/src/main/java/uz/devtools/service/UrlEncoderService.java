package uz.devtools.service;

import org.springframework.stereotype.Service;
import uz.devtools.dto.UrlResponse;

import java.net.URLDecoder;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

// URL encode/decode — UTF-8 charset bilan.
// Java standart URLEncoder/URLDecoder ishlatiladi (HTML form'lar uchun).
@Service
public class UrlEncoderService {

    // URL encode — bo'sh joy '+' bo'lishi mumkin (form-urlencoded standart)
    public UrlResponse encode(String text) {
        try {
            String result = URLEncoder.encode(text, StandardCharsets.UTF_8);
            return UrlResponse.ok(result);
        } catch (Exception ex) {
            return UrlResponse.error("Encode xatosi: " + ex.getMessage());
        }
    }

    // URL decode — '+' bo'sh joyga, %XX UTF-8 baytga o'giriladi
    public UrlResponse decode(String encoded) {
        try {
            String result = URLDecoder.decode(encoded, StandardCharsets.UTF_8);
            return UrlResponse.ok(result);
        } catch (IllegalArgumentException ex) {
            return UrlResponse.error("Noto'g'ri URL-encoded matn: " + ex.getMessage());
        }
    }
}
