package uz.devtools.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.devtools.dto.LoremRequest;
import uz.devtools.dto.LoremResponse;
import uz.devtools.service.LoremService;

// Lorem Ipsum generator — paragraf, jumla yoki so'z generatsiya qiladi.
@RestController
@RequestMapping("/api/tools/lorem")
public class LoremController {

    private final LoremService service;

    public LoremController(LoremService service) {
        this.service = service;
    }

    @PostMapping("/generate")
    public LoremResponse generate(@Valid @RequestBody LoremRequest req) {
        return service.generate(
                req.getType(),
                req.getCount(),
                req.getLanguage(),
                req.isStartWithLorem()
        );
    }
}
