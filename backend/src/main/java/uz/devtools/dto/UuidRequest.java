package uz.devtools.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

// UUID Generator uchun kiruvchi so'rov.
// version: "v4" (random), "v1" (time-based), "nil" (hammasi nol)
public class UuidRequest {

    @Min(value = 1, message = "count kamida 1 bo'lishi kerak")
    @Max(value = 100, message = "count ko'pi bilan 100 bo'lishi mumkin")
    private int count = 5;

    private String version = "v4";

    private boolean uppercase = false;

    private boolean hyphens = true;

    public int getCount() {
        return count;
    }

    public void setCount(int count) {
        this.count = count;
    }

    public String getVersion() {
        return version;
    }

    public void setVersion(String version) {
        this.version = version;
    }

    public boolean isUppercase() {
        return uppercase;
    }

    public void setUppercase(boolean uppercase) {
        this.uppercase = uppercase;
    }

    public boolean isHyphens() {
        return hyphens;
    }

    public void setHyphens(boolean hyphens) {
        this.hyphens = hyphens;
    }
}
