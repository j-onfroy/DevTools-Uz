package uz.devtools.dto;

// URL encode/decode natijasi — JSON Formatter pattern'iga mos
public class UrlResponse {

    private boolean valid;
    private String result;
    private String error;

    public UrlResponse() {
    }

    public static UrlResponse ok(String result) {
        UrlResponse r = new UrlResponse();
        r.valid = true;
        r.result = result;
        return r;
    }

    public static UrlResponse error(String message) {
        UrlResponse r = new UrlResponse();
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

    public String getResult() {
        return result;
    }

    public void setResult(String result) {
        this.result = result;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}
