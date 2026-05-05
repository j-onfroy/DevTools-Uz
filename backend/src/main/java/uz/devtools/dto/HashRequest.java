package uz.devtools.dto;

import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.util.List;

// Hash Generator uchun kiruvchi so'rov.
// Algoritmlar ro'yxati ixtiyoriy — bo'sh bo'lsa default 4 tasi ishlatiladi.
public class HashRequest {

    @NotNull(message = "Matn null bo'lmasligi kerak")
    @Size(max = 1_000_000, message = "Matn juda uzun (max 1 MB)")
    private String text;

    // null yoki bo'sh bo'lsa, service'da default qiymat ishlatiladi
    private List<String> algorithms;

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public List<String> getAlgorithms() {
        return algorithms;
    }

    public void setAlgorithms(List<String> algorithms) {
        this.algorithms = algorithms;
    }
}
