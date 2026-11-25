package com.simpletech.api.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.mail.MailException;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "email.modo", havingValue = "smtp")
public class EnviadorEmailSmtp implements EnviadorEmail {

    private static final Logger log = LoggerFactory.getLogger(EnviadorEmailSmtp.class);

    private final JavaMailSender mail;
    private final String remetente;

    public EnviadorEmailSmtp(JavaMailSender mail, @Value("${email.remetente}") String remetente) {
        this.mail = mail;
        this.remetente = remetente;
    }

    @Override
    public void enviarRecuperacao(String para, String link) {
        try {
            SimpleMailMessage m = new SimpleMailMessage();
            m.setFrom(remetente);
            m.setTo(para);
            m.setSubject("SimpleTech - Recuperação de senha");
            m.setText("Olá!\n\n"
                    + "Recebemos um pedido para criar uma nova senha no SimpleTech.\n"
                    + "Clique no link abaixo. Ele vale por 30 minutos e só pode ser usado uma vez:\n\n"
                    + link + "\n\n"
                    + "Se você não fez esse pedido, ignore este e-mail. Sua senha continua a mesma.\n\n"
                    + "Equipe SimpleTech");
            mail.send(m);
        } catch (MailException e) {
            // Não propaga o erro, para a resposta ser igual exista o e-mail ou não.
            log.error("Falha ao enviar e-mail de recuperação: {}", e.getMessage());
        }
    }
}