package com.simpletech.api.service;

import com.simpletech.api.dto.ContaDtos.ContaResponse;
import com.simpletech.api.model.Usuario;
import com.simpletech.api.repository.TokenRecuperacaoRepository;
import com.simpletech.api.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ContaService {

    private final UsuarioRepository usuarios;
    private final TokenRecuperacaoRepository tokens;
    private final PasswordEncoder encoder;

    public ContaService(UsuarioRepository usuarios,
                        TokenRecuperacaoRepository tokens,
                        PasswordEncoder encoder) {
        this.usuarios = usuarios;
        this.tokens = tokens;
        this.encoder = encoder;
    }

    @Transactional(readOnly = true)
    public ContaResponse obter(Long id) {
        return paraResposta(buscar(id));
    }

    @Transactional
    public ContaResponse atualizar(Long id, String nome, Integer idade) {
        Usuario usuario = buscar(id);
        usuario.setNome(nome.trim());
        usuario.setIdade(idade);
        return paraResposta(usuarios.save(usuario));
    }

    /** Apaga a conta se a senha estiver correta. Devolve false quando a senha não confere. */
    @Transactional
    public boolean excluir(Long id, String senha) {
        Usuario usuario = buscar(id);
        if (!encoder.matches(senha, usuario.getSenhaHash())) {
            return false;
        }
        tokens.apagarDoUsuario(id);
        usuarios.delete(usuario);
        return true;
    }

    private Usuario buscar(Long id) {
        return usuarios.findById(id)
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    private ContaResponse paraResposta(Usuario u) {
        return new ContaResponse(u.getNome(), u.getEmail(), u.getIdade());
    }
}