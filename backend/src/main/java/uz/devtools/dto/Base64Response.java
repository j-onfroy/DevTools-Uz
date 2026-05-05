package uz.devtools.dto;

// Base64 amaliyoti natijasi — JSON Formatter pattern'iga mos
public class Base64Response {

    private boolean valid;
    private String result;
    private String error;

    public Base64Response() {
    }

    public static Base64Response ok(String result) {
        Base64Response r = new Base64Response();
        r.valid = true;
        r.result = result;
        return r;
    }

    public static Base64Response error(String message) {
        Base64Response r = new Base64Response();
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
