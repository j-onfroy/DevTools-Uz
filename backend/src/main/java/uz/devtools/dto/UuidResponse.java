package uz.devtools.dto;

import java.util.List;

// UUID Generator natijasi
public class UuidResponse {

    private boolean valid;
    private List<String> uuids;
    private String error;

    public UuidResponse() {
    }

    public static UuidResponse ok(List<String> uuids) {
        UuidResponse r = new UuidResponse();
        r.valid = true;
        r.uuids = uuids;
        return r;
    }

    public static UuidResponse error(String message) {
        UuidResponse r = new UuidResponse();
        r.valid = false;
        r.error = message;
        r.uuids = List.of();
        return r;
    }

    public boolean isValid() {
        return valid;
    }

    public void setValid(boolean valid) {
        this.valid = valid;
    }

    public List<String> getUuids() {
        return uuids;
    }

    public void setUuids(List<String> uuids) {
        this.uuids = uuids;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}
