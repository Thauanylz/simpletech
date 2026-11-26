package com.simpletech.api.controller;

import com.simpletech.api.dto.ContaDtos.AtualizarContaRequest;
import com.simpletech.api.dto.ContaDtos.ContaResponse;
import com.simpletech.api.dto.ContaDtos.ExcluirContaRequest;
import com.simpletech.api.service.ContaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/conta")
public class ContaController {

    private final ContaService service;

    public ContaController(ContaService service) {
        this.service = service;
    }

    @GetMapping
    public ContaResponse obter(Authentication auth) {
        return service.obter(idDe(auth));
    }

    @PostMapping("/atualizar")
    public ContaResponse atualizar(Authentication auth, @Valid @RequestBody AtualizarContaRequest req) {
        return service.atualizar(idDe(auth), req.nome(), req.idade());
    }

    @PostMapping("/excluir")
    public ResponseEntity<Void> excluir(Authentication auth, @Valid @RequestBody ExcluirContaRequest req) {
        if (!service.excluir(idDe(auth), req.senha())) {
            return ResponseEntity.badRequest().build();
        }
        return ResponseEntity.noContent().build();
    }

    private static Long idDe(Authentication auth) {
        Object principal = auth.getPrincipal();
        if (principal instanceof Long id) {
            return id;
        }
        return Long.valueOf(principal.toString());
    }
}