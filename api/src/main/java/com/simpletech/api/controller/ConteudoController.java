package com.simpletech.api.controller;

import com.simpletech.api.dto.Dtos.CategoriaDto;
import com.simpletech.api.dto.Dtos.ConteudoDetalheDto;
import com.simpletech.api.dto.Dtos.ConteudoDto;
import com.simpletech.api.service.ConteudoService;
import java.util.List;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ConteudoController {

    private final ConteudoService service;

    public ConteudoController(ConteudoService service) {
        this.service = service;
    }

    @GetMapping("/categorias")
    public List<CategoriaDto> categorias() {
        return service.listarCategorias();
    }

    @GetMapping("/conteudos")
    public List<ConteudoDto> listar(@RequestParam(required = false) Long categoria,
                                    @RequestParam(required = false) String busca) {
        return service.listar(categoria, busca);
    }

    @GetMapping("/conteudos/{id}")
    public ConteudoDetalheDto detalhe(@PathVariable Long id) {
        return service.detalhe(id);
    }

    @GetMapping("/favoritos")
    public List<ConteudoDto> favoritos(@AuthenticationPrincipal Long usuarioId) {
        return service.favoritos(usuarioId);
    }

    @PostMapping("/favoritos/{id}")
    public ResponseEntity<Void> favoritar(@AuthenticationPrincipal Long usuarioId, @PathVariable Long id) {
        service.favoritar(usuarioId, id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/favoritos/{id}")
    public ResponseEntity<Void> desfavoritar(@AuthenticationPrincipal Long usuarioId, @PathVariable Long id) {
        service.desfavoritar(usuarioId, id);
        return ResponseEntity.noContent().build();
    }
}