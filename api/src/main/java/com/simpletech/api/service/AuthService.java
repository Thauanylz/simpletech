package com.simpletech.api.service;

import com.simpletech.api.dto.Dtos.AuthResponse;
import com.simpletech.api.dto.Dtos.LoginRequest;
import com.simpletech.api.dto.Dtos.RegistroRequest;
import com.simpletech.api.exception.ApiException;
import com.simpletech.api.model.Usuario;
import com.simpletech.api.repository.UsuarioRepository;
import com.simpletech.api.security.JwtService;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final UsuarioRepository usuarios;
    private final PasswordEncoder encoder;
    private final JwtService jwt;

    public AuthService(UsuarioRepository usuarios, PasswordEncoder encoder, JwtService jwt) {
        this.usuarios = usuarios;
        this.encoder = encoder;
        this.jwt = jwt;
    }

    @Transactional
    public AuthResponse registrar(RegistroRequest r) {
        String email = r.email().trim().toLowerCase();
        if (usuarios.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "Este e-mail já está cadastrado.");
        }
        Usuario u = new Usuario();
        u.setNome(r.nome().trim());
        u.setEmail(email);
        u.setIdade(r.idade());
        u.setSenhaHash(encoder.encode(r.senha()));
        usuarios.save(u);
        return new AuthResponse(jwt.gerar(u), u.getNome());
    }

    public AuthResponse login(LoginRequest r) {
        Usuario u = usuarios.findByEmailIgnoreCase(r.email().trim())
            .filter(x -> encoder.matches(r.senha(), x.getSenhaHash()))
            .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "E-mail ou senha incorretos."));
        return new AuthResponse(jwt.gerar(u), u.getNome());
    }
}