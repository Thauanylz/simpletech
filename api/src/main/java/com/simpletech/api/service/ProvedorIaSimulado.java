package com.simpletech.api.service;

import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "ia.provedor", havingValue = "simulado")
public class ProvedorIaSimulado implements ProvedorIa {

    @Override
    public String responder(String instrucoes, String mensagem) {
        return """
            {"resposta": "Esta é uma resposta de teste do assistente. Em breve ele responderá sua dúvida com a ajuda de Inteligência Artificial.",
             "passos": ["Abra o conteúdo do seu assunto na tela inicial.",
                        "Siga o passo a passo com calma.",
                        "Se ficar com dúvida, pergunte de novo."]}
            """;
    }
}