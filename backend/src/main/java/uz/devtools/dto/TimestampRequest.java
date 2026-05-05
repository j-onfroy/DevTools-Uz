package uz.devtools.dto;

// Timestamp Converter uchun kiruvchi so'rov.
// value bo'sh bo'lsa — service hozirgi vaqtni qaytaradi.
// mode "auto" bo'lsa, value formatiga qarab avtomatik aniqlanadi.
public class TimestampRequest {

    private String value;

    private String mode = "auto";

    public String getValue() {
        return value;
    }

    public void setValue(String value) {
        this.value = value;
    }

    public String getMode() {
        return mode;
    }

    public void setMode(String mode) {
        this.mode = mode;
    }
}
