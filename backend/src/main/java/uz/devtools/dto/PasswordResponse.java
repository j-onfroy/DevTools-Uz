package uz.devtools.dto;

import java.util.List;

// Password Generator natijasi
public class PasswordResponse {

    private boolean valid;
    private List<String> passwords;
    private String strength;
    private String error;

    public PasswordResponse() {
    }

    public static PasswordResponse ok(List<String> passwords, String strength) {
        PasswordResponse r = new PasswordResponse();
        r.valid = true;
        r.passwords = passwords;
        r.strength = strength;
        return r;
    }

    public static PasswordResponse error(String message) {
        PasswordResponse r = new PasswordResponse();
        r.valid = false;
        r.error = message;
        r.passwords = List.of();
        return r;
    }

    public boolean isValid() {
        return valid;
    }

    public void setValid(boolean valid) {
        this.valid = valid;
    }

    public List<String> getPasswords() {
        return passwords;
    }

    public void setPasswords(List<String> passwords) {
        this.passwords = passwords;
    }

    public String getStrength() {
        return strength;
    }

    public void setStrength(String strength) {
        this.strength = strength;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}
