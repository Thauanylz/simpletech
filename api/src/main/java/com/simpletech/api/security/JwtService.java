package com.simpletech.api.security;

import com.simpletech.api.model.Usuario;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import java.nio.charset.StandardCharsets;
import java.util.Date;
import javax.crypto.SecretKey;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

    private final SecretKey chave;
    private final long expiracaoMinutos;

    public JwtService(@Value("${jwt.secret}") String segredo,
                      @Value("${jwt.expiracao-minutos}") long expiracaoMinutos) {
        if (segredo == null || segredo.getBytes(StandardCharsets.UTF_8).length < 32) {
            throw new IllegalStateException(
                "Defina jwt.secret com pelo menos 32 caracteres (application-local.properties ou variável JWT_SECRET).");
        }
        this.chave = Keys.hmacShaKeyFor(segredo.getBytes(StandardCharsets.UTF_8));
        this.expiracaoMinutos = expiracaoMinutos;
    }

    public String gerar(Usuario u) {
        long agora = System.currentTimeMillis();
        return Jwts.builder()
            .subject(String.valueOf(u.getId()))
            .claim("nome", u.getNome())
            .issuedAt(new Date(agora))
            .expiration(new Date(agora + expiracaoMinutos * 60_000))
            .signWith(chave)
            .compact();
    }

    /** Retorna o id do usuário ou lança exceção se o token for inválido ou estiver expirado. */
    public Long validar(String token) {
        String sub = Jwts.parser().verifyWith(chave).build()
            .parseSignedClaims(token).getPayload().getSubject();
        return Long.valueOf(sub);
    }
}