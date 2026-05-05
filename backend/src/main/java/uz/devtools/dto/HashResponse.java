package uz.devtools.dto;

import java.util.LinkedHashMap;
import java.util.Map;

// Hash Generator natijasi — algoritm nomi → hex hash dict
public class HashResponse {

    private boolean valid;
    private Map<String, String> hashes;
    private String error;

    public HashResponse() {
    }

    public static HashResponse ok(Map<String, String> hashes) {
        HashResponse r = new HashResponse();
        r.valid = true;
        r.hashes = hashes;
        return r;
    }

    public static HashResponse error(String message) {
        HashResponse r = new HashResponse();
        r.valid = false;
        r.error = message;
        r.hashes = new LinkedHashMap<>();
        return r;
    }

    public boolean isValid() {
        return valid;
    }

    public void setValid(boolean valid) {
        this.valid = valid;
    }

    public Map<String, String> getHashes() {
        return hashes;
    }

    public void setHashes(Map<String, String> hashes) {
        this.hashes = hashes;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}
