package uz.devtools.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// URL encode/decode endpoint'lari uchun kiruvchi so'rov
public class UrlRequest {

    @NotNull(message = "Matn null bo'lmasligi kerak")
    @Size(max = 100_000, message = "Matn juda uzun (max 100 KB)")
    private String text;

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
