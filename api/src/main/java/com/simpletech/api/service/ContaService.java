package com.simpletech.api.service;

import com.simpletech.api.dto.ContaDtos.ContaResponse;
import com.simpletech.api.repository.TokenRecuperacaoRepository;
import com.simpletech.api.repository.UsuarioRepository;
import org.springframework.http.HttpStatus;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class ContaService {

    private final JdbcTemplate jdbc;
    private final UsuarioRepository usuarios;
    private final TokenRecuperacaoRepository tokens;
    private final PasswordEncoder encoder;

    public ContaService(JdbcTemplate jdbc,
                        UsuarioRepository usuarios,
                        TokenRecuperacaoRepository tokens,
                        PasswordEncoder encoder) {
        this.jdbc = jdbc;
        this.usuarios = usuarios;
        this.tokens = tokens;
        this.encoder = encoder;
    }

    public ContaResponse obter(Long id) {
        return jdbc.query(
                        "select nome, email, idade from usuarios where id = ?",
                        (rs, i) -> new ContaResponse(rs.getString("nome"), rs.getString("email"), rs.getInt("idade")),
                        id)
                .stream()
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));
    }

    @Transactional
    public ContaResponse atualizar(Long id, String nome, Integer idade) {
        int linhas = jdbc.update("update usuarios set nome = ?, idade = ? where id = ?", nome.trim(), idade, id);
        if (linhas == 0) {
            throw new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado");
        }
        return obter(id);
    }

    /** Apaga a conta se a senha estiver correta. Devolve false quando a senha não confere. */
    @Transactional
    public boolean excluir(Long id, String senha) {
        String hash = jdbc.query("select senha_hash from usuarios where id = ?", (rs, i) -> rs.getString(1), id)
                .stream()
                .findFirst()
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.NOT_FOUND, "Usuário não encontrado"));

        if (!encoder.matches(senha, hash)) {
            return false;
        }
        tokens.apagarDoUsuario(id);
        usuarios.deleteById(id);
        return true;
    }
}