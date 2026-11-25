package com.simpletech.api.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "email.modo", havingValue = "log", matchIfMissing = true)
public class EnviadorEmailLog implements EnviadorEmail {

    private static final Logger log = LoggerFactory.getLogger(EnviadorEmailLog.class);

    @Override
    public void enviarRecuperacao(String para, String link) {
        log.warn("MODO TESTE - e-mail NAO enviado. Link de recuperacao para {}: {}", para, link);
    }
}