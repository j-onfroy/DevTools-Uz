package uz.devtools.service;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.util.DefaultIndenter;
import com.fasterxml.jackson.core.util.DefaultPrettyPrinter;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.ObjectWriter;
import org.springframework.stereotype.Service;
import uz.devtools.dto.JsonFormatResponse;

// JSON'ni format / minify / validate qilish uchun service.
// Jackson ObjectMapper'ni ishlatadi, xato bo'lsa qator/ustun bilan natija qaytaradi.
@Service
public class JsonFormatterService {

    private final ObjectMapper objectMapper = new ObjectMapper();

    // Chiroyli (pretty) format — berilgan indent miqdori bilan
    public JsonFormatResponse format(String json, int indent) {
        try {
            JsonNode node = objectMapper.readTree(json);
            ObjectWriter writer = objectMapper.writer(prettyPrinter(indent));
            String result = writer.writeValueAsString(node);
            return JsonFormatResponse.ok(result);
        } catch (JsonProcessingException ex) {
            return errorFrom(ex);
        }
    }

    // Minify — bo'sh joylarni olib tashlaydi
    public JsonFormatResponse minify(String json) {
        try {
            JsonNode node = objectMapper.readTree(json);
            String result = objectMapper.writeValueAsString(node);
            return JsonFormatResponse.ok(result);
        } catch (JsonProcessingException ex) {
            return errorFrom(ex);
        }
    }

    // Faqat tekshiradi — natijada result bo'lmaydi
    public JsonFormatResponse validate(String json) {
        try {
            objectMapper.readTree(json);
            return JsonFormatResponse.ok(null);
        } catch (JsonProcessingException ex) {
            return errorFrom(ex);
        }
    }

    // Indent uchun maxsus printer — har bir bosqich uchun N ta probel
    private DefaultPrettyPrinter prettyPrinter(int indent) {
        String pad = " ".repeat(Math.max(0, indent));
        DefaultIndenter indenter = new DefaultIndenter(pad, DefaultIndenter.SYS_LF);
        DefaultPrettyPrinter printer = new DefaultPrettyPrinter();
        printer.indentObjectsWith(indenter);
        printer.indentArraysWith(indenter);
        return printer;
    }

    // Jackson xatosidan qator/ustun va xabar ajratib oladi
    private JsonFormatResponse errorFrom(JsonProcessingException ex) {
        Integer line = null;
        Integer column = null;
        if (ex.getLocation() != null) {
            line = ex.getLocation().getLineNr();
            column = ex.getLocation().getColumnNr();
        }
        String message = ex.getOriginalMessage() != null
                ? ex.getOriginalMessage()
                : ex.getMessage();
        return JsonFormatResponse.error(message, line, column);
    }
}
