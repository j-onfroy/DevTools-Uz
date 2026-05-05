package uz.devtools.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

// Password Generator uchun kiruvchi so'rov.
// Kamida bitta charset toggle yoqilgan bo'lishi kerak (validatsiya service'da).
public class PasswordRequest {

    @Min(value = 4, message = "length kamida 4 bo'lishi kerak")
    @Max(value = 128, message = "length ko'pi bilan 128 bo'lishi mumkin")
    private int length = 16;

    private boolean uppercase = true;
    private boolean lowercase = true;
    private boolean numbers = true;
    private boolean symbols = true;

    // 0/O/1/l/I kabi adashtiruvchi belgilarni chiqarib tashlash
    private boolean excludeAmbiguous = false;

    @Min(value = 1, message = "count kamida 1 bo'lishi kerak")
    @Max(value = 20, message = "count ko'pi bilan 20 bo'lishi mumkin")
    private int count = 1;

    public int getLength() {
        return length;
    }

    public void setLength(int length) {
        this.length = length;
    }

    public boolean isUppercase() {
        return uppercase;
    }

    public void setUppercase(boolean uppercase) {
        this.uppercase = uppercase;
    }

    public boolean isLowercase() {
        return lowercase;
    }

    public void setLowercase(boolean lowercase) {
        this.lowercase = lowercase;
    }

    public boolean isNumbers() {
        return numbers;
    }

    public void setNumbers(boolean numbers) {
        this.numbers = numbers;
    }

    public boolean isSymbols() {
        return symbols;
    }

    public void setSymbols(boolean symbols) {
        this.symbols = symbols;
    }

    public boolean isExcludeAmbiguous() {
        return excludeAmbiguous;
    }

    public void setExcludeAmbiguous(boolean excludeAmbiguous) {
        this.excludeAmbiguous = excludeAmbiguous;
    }

    public int getCount() {
        return count;
    }

    public void setCount(int count) {
        this.count = count;
    }
}
