package uz.devtools.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.devtools.dto.UrlRequest;
import uz.devtools.dto.UrlResponse;
import uz.devtools.service.UrlEncoderService;

// URL Encoder — encode / decode
@RestController
@RequestMapping("/api/tools/url")
public class UrlEncoderController {

    private final UrlEncoderService service;

    public UrlEncoderController(UrlEncoderService service) {
        this.service = service;
    }

    @PostMapping("/encode")
    public UrlResponse encode(@Valid @RequestBody UrlRequest req) {
        return service.encode(req.getText());
    }

    @PostMapping("/decode")
    public UrlResponse decode(@Valid @RequestBody UrlRequest req) {
        return service.decode(req.getText());
    }
}
