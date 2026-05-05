package uz.devtools.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;

// JSON Formatter endpoint'lari uchun kiruvchi so'rov
public class JsonFormatRequest {

    @NotBlank(message = "JSON bo'sh bo'lmasligi kerak")
    private String json;

    @Min(value = 0, message = "Indent 0 dan kichik bo'lmasligi kerak")
    @Max(value = 8, message = "Indent 8 dan katta bo'lmasligi kerak")
    private Integer indent = 2;

    public String getJson() {
        return json;
    }

    public void setJson(String json) {
        this.json = json;
    }

    public Integer getIndent() {
        return indent == null ? 2 : indent;
    }

    public void setIndent(Integer indent) {
        this.indent = indent;
    }
}
