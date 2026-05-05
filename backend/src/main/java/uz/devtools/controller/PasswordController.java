package uz.devtools.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.devtools.dto.PasswordRequest;
import uz.devtools.dto.PasswordResponse;
import uz.devtools.service.PasswordService;

// Password Generator
@RestController
@RequestMapping("/api/tools/password")
public class PasswordController {

    private final PasswordService service;

    public PasswordController(PasswordService service) {
        this.service = service;
    }

    @PostMapping("/generate")
    public PasswordResponse generate(@Valid @RequestBody PasswordRequest req) {
        return service.generate(
                req.getLength(),
                req.isUppercase(),
                req.isLowercase(),
                req.isNumbers(),
                req.isSymbols(),
                req.isExcludeAmbiguous(),
                req.getCount()
        );
    }
}
