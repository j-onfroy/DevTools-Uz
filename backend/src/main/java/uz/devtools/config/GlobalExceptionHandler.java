package uz.devtools.config;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.stream.Collectors;

// Barcha tool'lar uchun umumiy xato javoblarini bir xil ko'rinishda qaytaradi
@RestControllerAdvice
public class GlobalExceptionHandler {

    // @Valid validatsiya xatolari — 400 + maydon nomlari bilan
    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<Map<String, Object>> handleValidation(MethodArgumentNotValidException ex) {
        Map<String, String> fields = ex.getBindingResult().getFieldErrors().stream()
                .collect(Collectors.toMap(
                        FieldError::getField,
                        err -> err.getDefaultMessage() == null ? "Noto'g'ri qiymat" : err.getDefaultMessage(),
                        (a, b) -> a
                ));
        Map<String, Object> body = baseBody(HttpStatus.BAD_REQUEST, "So'rov ma'lumotlari noto'g'ri");
        body.put("fields", fields);
        return ResponseEntity.badRequest().body(body);
    }

    // Boshqa kutilmagan xatoliklar — 500
    @ExceptionHandler(Exception.class)
    public ResponseEntity<Map<String, Object>> handleAny(Exception ex) {
        Map<String, Object> body = baseBody(HttpStatus.INTERNAL_SERVER_ERROR,
                "Serverda kutilmagan xatolik yuz berdi");
        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(body);
    }

    private Map<String, Object> baseBody(HttpStatus status, String message) {
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("timestamp", Instant.now().toString());
        body.put("status", status.value());
        body.put("error", status.getReasonPhrase());
        body.put("message", message);
        return body;
    }
}
