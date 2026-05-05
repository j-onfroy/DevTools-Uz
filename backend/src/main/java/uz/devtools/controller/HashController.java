package uz.devtools.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.devtools.dto.HashRequest;
import uz.devtools.dto.HashResponse;
import uz.devtools.service.HashService;

// Hash Generator — MD5 / SHA-1 / SHA-256 / SHA-512
@RestController
@RequestMapping("/api/tools/hash")
public class HashController {

    private final HashService service;

    public HashController(HashService service) {
        this.service = service;
    }

    @PostMapping
    public HashResponse generate(@Valid @RequestBody HashRequest req) {
        return service.generate(req.getText(), req.getAlgorithms());
    }
}
