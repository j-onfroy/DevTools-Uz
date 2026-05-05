package uz.devtools.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.devtools.dto.JsonFormatRequest;
import uz.devtools.dto.JsonFormatResponse;
import uz.devtools.service.JsonFormatterService;

// JSON Formatter — pretty / minify / validate endpoint'lari
@RestController
@RequestMapping("/api/tools/json")
public class JsonFormatterController {

    private final JsonFormatterService service;

    public JsonFormatterController(JsonFormatterService service) {
        this.service = service;
    }

    @PostMapping("/format")
    public JsonFormatResponse format(@Valid @RequestBody JsonFormatRequest req) {
        return service.format(req.getJson(), req.getIndent());
    }

    @PostMapping("/minify")
    public JsonFormatResponse minify(@Valid @RequestBody JsonFormatRequest req) {
        return service.minify(req.getJson());
    }

    @PostMapping("/validate")
    public JsonFormatResponse validate(@Valid @RequestBody JsonFormatRequest req) {
        return service.validate(req.getJson());
    }
}
