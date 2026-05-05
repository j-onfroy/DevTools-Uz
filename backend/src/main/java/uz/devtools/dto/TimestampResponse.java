package uz.devtools.dto;

// Timestamp Converter natijasi — har xil format'larda ko'rsatilgan vaqt.
public class TimestampResponse {

    private boolean valid;
    private long unix;
    private long unixMillis;
    private String iso;
    private String utc;
    private String local;
    private String tashkent;
    private String relative;
    private String dayOfWeek;
    private String error;

    public TimestampResponse() {
    }

    public static TimestampResponse error(String message) {
        TimestampResponse r = new TimestampResponse();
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

    public long getUnix() {
        return unix;
    }

    public void setUnix(long unix) {
        this.unix = unix;
    }

    public long getUnixMillis() {
        return unixMillis;
    }

    public void setUnixMillis(long unixMillis) {
        this.unixMillis = unixMillis;
    }

    public String getIso() {
        return iso;
    }

    public void setIso(String iso) {
        this.iso = iso;
    }

    public String getUtc() {
        return utc;
    }

    public void setUtc(String utc) {
        this.utc = utc;
    }

    public String getLocal() {
        return local;
    }

    public void setLocal(String local) {
        this.local = local;
    }

    public String getTashkent() {
        return tashkent;
    }

    public void setTashkent(String tashkent) {
        this.tashkent = tashkent;
    }

    public String getRelative() {
        return relative;
    }

    public void setRelative(String relative) {
        this.relative = relative;
    }

    public String getDayOfWeek() {
        return dayOfWeek;
    }

    public void setDayOfWeek(String dayOfWeek) {
        this.dayOfWeek = dayOfWeek;
    }

    public String getError() {
        return error;
    }

    public void setError(String error) {
        this.error = error;
    }
}
