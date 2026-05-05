package uz.devtools.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

// JWT Decoder uchun kiruvchi so'rov.
public class JwtDecodeRequest {

    @NotBlank(message = "Token bo'sh bo'lmasligi kerak")
    @Size(max = 100_000, message = "Token juda uzun")
    private String token;

    public String getToken() {
        return token;
    }

    public void setToken(String token) {
        this.token = token;
    }
}
