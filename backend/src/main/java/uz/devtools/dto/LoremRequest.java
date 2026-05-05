package uz.devtools.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;

// Lorem Ipsum generatsiya uchun kiruvchi so'rov.
// type: "paragraphs" | "sentences" | "words"
// language: "lorem" | "uzbek" | "mixed"
public class LoremRequest {

    private String type = "paragraphs";

    @Min(value = 1, message = "Soni kamida 1 bo'lishi kerak")
    @Max(value = 100, message = "Soni 100 dan oshmasligi kerak")
    private int count = 3;

    private String language = "lorem";

    private boolean startWithLorem = true;

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public int getCount() {
        return count;
    }

    public void setCount(int count) {
        this.count = count;
    }

    public String getLanguage() {
        return language;
    }

    public void setLanguage(String language) {
        this.language = language;
    }

    public boolean isStartWithLorem() {
        return startWithLorem;
    }

    public void setStartWithLorem(boolean startWithLorem) {
        this.startWithLorem = startWithLorem;
    }
}
