package com.simpletech.api.service;

import com.simpletech.api.model.TokenRecuperacao;
import com.simpletech.api.repository.TokenRecuperacaoRepository;
import com.simpletech.api.repository.UsuarioRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Base64;
import java.util.HexFormat;

@Service
public class RecuperacaoSenhaService {

    private static final long VALIDADE_MINUTOS = 30;
    private static final SecureRandom RANDOM = new SecureRandom();

    private final UsuarioRepository usuarios;
    private final TokenRecuperacaoRepository tokens;
    private final PasswordEncoder encoder;
    private final JdbcTemplate jdbc;
    private final EnviadorEmail enviador;
    private final String urlFront;

    public RecuperacaoSenhaService(UsuarioRepository usuarios,
                                   TokenRecuperacaoRepository tokens,
                                   PasswordEncoder encoder,
                                   JdbcTemplate jdbc,
                                   EnviadorEmail enviador,
                                   @Value("${app.url-front:http://localhost:5173}") String urlFront) {
        this.usuarios = usuarios;
        this.tokens = tokens;
        this.encoder = encoder;
        this.jdbc = jdbc;
        this.enviador = enviador;
        this.urlFront = urlFront;
    }

    @Transactional
    public void solicitar(String email) {
        String emailLimpo = email.trim();
        usuarios.findByEmailIgnoreCase(emailLimpo).ifPresent(usuario -> {
            tokens.apagarDoUsuario(usuario.getId());

            byte[] bytes = new byte[32];
            RANDOM.nextBytes(bytes);
            String token = Base64.getUrlEncoder().withoutPadding().encodeToString(bytes);

            TokenRecuperacao t = new TokenRecuperacao();
            t.setUsuario(usuario);
            t.setTokenHash(hash(token));
            t.setExpiraEm(Instant.now().plus(VALIDADE_MINUTOS, ChronoUnit.MINUTES));
            tokens.save(t);

            enviador.enviarRecuperacao(emailLimpo, urlFront + "/redefinir-senha?token=" + token);
        });
    }

    @Transactional
    public void redefinir(String token, String novaSenha) {
        TokenRecuperacao t = tokens.findByTokenHash(hash(token))
                .orElseThrow(() -> new IllegalArgumentException("Token invalido"));

        if (t.isUsado() || t.getExpiraEm().isBefore(Instant.now())) {
            throw new IllegalArgumentException("Token invalido ou expirado");
        }

        jdbc.update("update usuarios set senha_hash = ? where id = ?",
                encoder.encode(novaSenha), t.getUsuario().getId());
        t.setUsado(true);
    }

    private static String hash(String token) {
        try {
            MessageDigest md = MessageDigest.getInstance("SHA-256");
            return HexFormat.of().formatHex(md.digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
