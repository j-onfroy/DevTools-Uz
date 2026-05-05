package uz.devtools.controller;

import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import uz.devtools.dto.TimestampRequest;
import uz.devtools.dto.TimestampResponse;
import uz.devtools.service.TimestampService;

// Timestamp Converter — Unix epoch ↔ ISO/UTC/Toshkent
@RestController
@RequestMapping("/api/tools/timestamp")
public class TimestampController {

    private final TimestampService service;

    public TimestampController(TimestampService service) {
        this.service = service;
    }

    @PostMapping("/convert")
    public TimestampResponse convert(@Valid @RequestBody TimestampRequest req) {
        return service.convert(req.getValue(), req.getMode());
    }
}
