package uz.devtools.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

// Base64 encode/decode endpoint'lari uchun kiruvchi so'rov.
// Bo'sh string ham ruxsat etiladi (encode("") = ""), ammo null bo'lmasin.
public class Base64Request {

    @NotNull(message = "Matn null bo'lmasligi kerak")
    @Size(max = 1_000_000, message = "Matn juda uzun (max 1 MB)")
    private String text;

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }
}
