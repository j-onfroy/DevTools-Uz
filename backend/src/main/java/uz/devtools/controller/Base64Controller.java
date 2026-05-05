package uz.devtools.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.devtools.dto.Base64Request;
import uz.devtools.dto.Base64Response;
import uz.devtools.service.Base64Service;

// Base64 — encode / decode / URL-safe variantlar
@RestController
@RequestMapping("/api/tools/base64")
public class Base64Controller {

    private final Base64Service service;

    public Base64Controller(Base64Service service) {
        this.service = service;
    }

    @PostMapping("/encode")
    public Base64Response encode(@Valid @RequestBody Base64Request req) {
        return service.encode(req.getText());
    }

    @PostMapping("/decode")
    public Base64Response decode(@Valid @RequestBody Base64Request req) {
        return service.decode(req.getText());
    }

    @PostMapping("/encode-url")
    public Base64Response encodeUrl(@Valid @RequestBody Base64Request req) {
        return service.encodeUrl(req.getText());
    }

    @PostMapping("/decode-url")
    public Base64Response decodeUrl(@Valid @RequestBody Base64Request req) {
        return service.decodeUrl(req.getText());
    }
}
