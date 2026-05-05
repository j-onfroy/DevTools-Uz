package uz.devtools.dto;

// Lorem Ipsum natijasi.
public class LoremResponse {

    private boolean valid;
    private String text;
    private int characterCount;
    private int wordCount;
    private int paragraphCount;
    private String error;

    public LoremResponse() {
    }

    public static LoremResponse error(String message) {
        LoremResponse r = new LoremResponse();
        r.valid = false;
        r.error = message;
        return r;
    }

    public boolean isValid() {
        return valid;
    }

    public void setValid(boolean valid) {
        this.valid = valid;
    }

    public String getText() {
        return text;
    }

    public void setText(String text) {
        this.text = text;
    }

    public int getCharacterCount() {
        return characterCount;
    }

    public void setCharacterCount(int characterCount) {
        this.characterCount = characterCount;
    }

    public int getWordCount() {
        return wordCount;
    }

    public void setWordCount(int wordCount) {
        this.wordCount = wordCount;
    }

    public int getParagraphCount() {
        return paragraphCount;
    }

    public void setParagraphCount(int paragraphCount) {
        this.paragraphCount = paragraphCount;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}
