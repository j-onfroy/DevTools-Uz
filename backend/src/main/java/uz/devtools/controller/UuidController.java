package uz.devtools.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.devtools.dto.UuidRequest;
import uz.devtools.dto.UuidResponse;
import uz.devtools.service.UuidService;

// UUID / GUID Generator
@RestController
@RequestMapping("/api/tools/uuid")
public class UuidController {

    private final UuidService service;

    public UuidController(UuidService service) {
        this.service = service;
    }

    @PostMapping("/generate")
    public UuidResponse generate(@Valid @RequestBody UuidRequest req) {
        return service.generate(req.getCount(), req.getVersion(), req.isUppercase(), req.isHyphens());
    }
}
