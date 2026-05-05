package uz.devtools.dto;

// JSON Formatter natijasi — har doim qaytadi (xato bo'lsa ham 200 status bilan)
public class JsonFormatResponse {

    private boolean valid;
    private String result;
    private String error;
    private Integer line;
    private Integer column;

    public JsonFormatResponse() {
    }

    public static JsonFormatResponse ok(String result) {
        JsonFormatResponse r = new JsonFormatResponse();
        r.valid = true;
        r.result = result;
        return r;
    }

    public static JsonFormatResponse error(String message, Integer line, Integer column) {
        JsonFormatResponse r = new JsonFormatResponse();
        r.valid = false;
        r.error = message;
        r.line = line;
        r.column = column;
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

    public Integer getLine() {
        return line;
    }

    public void setLine(Integer line) {
        this.line = line;
    }

    public Integer getColumn() {
        return column;
    }

    public void setColumn(Integer column) {
        this.column = column;
    }
}
