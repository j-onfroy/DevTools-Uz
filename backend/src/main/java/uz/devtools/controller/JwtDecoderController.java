package uz.devtools.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.devtools.dto.JwtDecodeRequest;
import uz.devtools.dto.JwtDecodeResponse;
import uz.devtools.service.JwtDecoderService;

// JWT Decoder — token'ni decode qiladi (verify qilmaydi).
@RestController
@RequestMapping("/api/tools/jwt")
public class JwtDecoderController {

    private final JwtDecoderService service;

    public JwtDecoderController(JwtDecoderService service) {
        this.service = service;
    }

    @PostMapping("/decode")
    public JwtDecodeResponse decode(@Valid @RequestBody JwtDecodeRequest req) {
        return service.decode(req.getToken());
    }
}
