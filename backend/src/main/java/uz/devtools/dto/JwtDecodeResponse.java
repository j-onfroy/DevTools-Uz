package uz.devtools.dto;

import java.util.Map;

// JWT Decoder natijasi.
// Header va Payload — JSON object'lar (Jackson Map<String, Object>).
// Signature faqat ko'rsatiladi, verify qilinmaydi (secret kerak).
public class JwtDecodeResponse {

    private boolean valid;
    private Map<String, Object> header;
    private Map<String, Object> payload;
    private String signature;

    private String algorithm;
    private String type;

    // Standart claims (payload'dan ajratilgan, foydalanuvchi tezroq ko'rishi uchun)
    private Long issuedAt;
    private Long expiresAt;
    private Long notBefore;
    private String issuer;
    private String subject;
    private Object audience;
    private String jti;

    private boolean expired;
    private String expiresIn;
    private String error;

    public JwtDecodeResponse() {
    }

    public static JwtDecodeResponse error(String message) {
        JwtDecodeResponse r = new JwtDecodeResponse();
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

    public Map<String, Object> getHeader() {
        return header;
    }

    public void setHeader(Map<String, Object> header) {
        this.header = header;
    }

    public Map<String, Object> getPayload() {
        return payload;
    }

    public void setPayload(Map<String, Object> payload) {
        this.payload = payload;
    }

    public String getSignature() {
        return signature;
    }

    public void setSignature(String signature) {
        this.signature = signature;
    }

    public String getAlgorithm() {
        return algorithm;
    }

    public void setAlgorithm(String algorithm) {
        this.algorithm = algorithm;
    }

    public String getType() {
        return type;
    }

    public void setType(String type) {
        this.type = type;
    }

    public Long getIssuedAt() {
        return issuedAt;
    }

    public void setIssuedAt(Long issuedAt) {
        this.issuedAt = issuedAt;
    }

    public Long getExpiresAt() {
        return expiresAt;
    }

    public void setExpiresAt(Long expiresAt) {
        this.expiresAt = expiresAt;
    }

    public Long getNotBefore() {
        return notBefore;
    }

    public void setNotBefore(Long notBefore) {
        this.notBefore = notBefore;
    }

    public String getIssuer() {
        return issuer;
    }

    public void setIssuer(String issuer) {
        this.issuer = issuer;
    }

    public String getSubject() {
        return subject;
    }

    public void setSubject(String subject) {
        this.subject = subject;
    }

    public Object getAudience() {
        return audience;
    }

    public void setAudience(Object audience) {
        this.audience = audience;
    }

    public String getJti() {
        return jti;
    }

    public void setJti(String jti) {
        this.jti = jti;
    }

    public boolean isExpired() {
        return expired;
    }

    public void setExpired(boolean expired) {
        this.expired = expired;
    }

    public String getExpiresIn() {
        return expiresIn;
    }

    public void setExpiresIn(String expiresIn) {
        this.expiresIn = expiresIn;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}
