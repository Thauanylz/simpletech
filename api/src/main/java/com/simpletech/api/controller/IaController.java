package com.simpletech.api.controller;

import com.simpletech.api.dto.Dtos.IaRequest;
import com.simpletech.api.dto.Dtos.IaResponse;
import com.simpletech.api.service.IaService;
import jakarta.validation.Valid;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/ia")
public class IaController {

    private final IaService service;

    public IaController(IaService service) {
        this.service = service;
    }

    @PostMapping("/assistente")
    public IaResponse assistente(@AuthenticationPrincipal Long usuarioId,
                                 @Valid @RequestBody IaRequest req) {
        return service.responder(usuarioId, req.mensagem());
    }
}