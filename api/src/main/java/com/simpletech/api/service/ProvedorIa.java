package com.simpletech.api.service;

public interface ProvedorIa {

    /**
     * Envia as instruções e a mensagem ao modelo e devolve o texto bruto da resposta
     * (esperado: JSON no formato {"resposta": "...", "passos": ["..."]}).
     */
    String responder(String instrucoes, String mensagem);
}