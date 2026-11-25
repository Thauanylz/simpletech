package com.simpletech.api.controller;

import com.simpletech.api.dto.RecuperacaoDtos.EsqueciSenhaRequest;
import com.simpletech.api.dto.RecuperacaoDtos.RedefinirSenhaRequest;
import com.simpletech.api.service.RecuperacaoSenhaService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class RecuperacaoSenhaController {

    private final RecuperacaoSenhaService service;

    public RecuperacaoSenhaController(RecuperacaoSenhaService service) {
        this.service = service;
    }

    @PostMapping("/esqueci-senha")
    public ResponseEntity<Map<String, String>> esqueci(@Valid @RequestBody EsqueciSenhaRequest req) {
        service.solicitar(req.email());
        return ResponseEntity.ok(Map.of("mensagem",
                "Se o e-mail estiver cadastrado, enviaremos as instruções."));
    }

    @PostMapping("/redefinir-senha")
    public ResponseEntity<Map<String, String>> redefinir(@Valid @RequestBody RedefinirSenhaRequest req) {
        try {
            service.redefinir(req.token(), req.novaSenha());
            return ResponseEntity.ok(Map.of("mensagem", "Senha alterada com sucesso."));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.badRequest().body(Map.of("mensagem", "Link inválido ou expirado."));
        }
    }
}
