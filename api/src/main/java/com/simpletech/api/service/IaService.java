package com.simpletech.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.simpletech.api.dto.Dtos.IaResponse;
import com.simpletech.api.exception.ApiException;
import java.util.ArrayDeque;
import java.util.ArrayList;
import java.util.Deque;
import java.util.List;
import java.util.Map;
import java.util.concurrent.CompletableFuture;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.TimeUnit;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;

@Service
public class IaService {

    private static final int MAX_PASSOS = 6;

    // Evita enviar senhas, CPF e números de cartão ao provedor de IA
    private static final Pattern SENSIVEL = Pattern.compile(
        "(?i)(senha|password|cvv|c[oó]digo de seguran[cç]a|token)\\s*(é|e|:|=)?\\s*\\S*\\d"
        + "|\\d{3}\\.?\\d{3}\\.?\\d{3}-?\\d{2}"
        + "|(\\d[ -]?){13,19}");

    private static final String INSTRUCOES = """
        Você é o assistente do SimpleTech, plataforma que ajuda pessoas com 50 anos ou mais a usar a tecnologia.
        Regras:
        - Responda em português do Brasil, com linguagem simples, clara e respeitosa.
        - Use no máximo 3 frases curtas na resposta.
        - Use apenas as informações da pergunta. Não invente dados, preços ou procedimentos. Se não tiver certeza, diga isso.
        - Ajude somente com tecnologia (celular, aplicativos, internet, comunicação digital e segurança digital). Recuse com educação perguntas médicas ou financeiras.
        - Quando útil, explique em passos simples (no máximo 6).
        - Em assuntos de segurança digital, alerte sobre os riscos e indique práticas seguras.
        - Nunca peça senhas, códigos ou dados pessoais.
        - Responda SOMENTE com um JSON neste formato: {"resposta": "texto", "passos": ["passo 1", "passo 2"]}. Se não houver passos, use "passos": [].
        """;

    private final ProvedorIa provedor;
    private final ObjectMapper mapper = new ObjectMapper();
    private final int limitePorMinuto;
    private final int timeoutSegundos;
    private final Map<Long, Deque<Long>> acessos = new ConcurrentHashMap<>();

    public IaService(ProvedorIa provedor,
                     @Value("${ia.limite-por-minuto}") int limitePorMinuto,
                     @Value("${ia.timeout-segundos}") int timeoutSegundos) {
        this.provedor = provedor;
        this.limitePorMinuto = limitePorMinuto;
        this.timeoutSegundos = timeoutSegundos;
    }

    public IaResponse responder(Long usuarioId, String mensagem) {
        verificarLimite(usuarioId);

        if (SENSIVEL.matcher(mensagem).find()) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                "Por segurança, não envie senhas, números de cartão ou documentos.");
        }

        // Até 2 tentativas, com tempo limite em cada uma
        for (int tentativa = 1; tentativa <= 2; tentativa++) {
            try {
                String bruto = CompletableFuture
                    .supplyAsync(() -> provedor.responder(INSTRUCOES, mensagem.trim()))
                    .get(timeoutSegundos, TimeUnit.SECONDS);
                return validar(bruto);
            } catch (InterruptedException e) {
                Thread.currentThread().interrupt();
                break;
            } catch (Exception e) {
                // resposta inválida, lentidão ou falha do provedor: tenta de novo
            }
        }
        throw new ApiException(HttpStatus.SERVICE_UNAVAILABLE,
            "O assistente não está disponível agora. Tente novamente mais tarde.");
    }

    private void verificarLimite(Long usuarioId) {
        long agora = System.currentTimeMillis();
        Deque<Long> fila = acessos.computeIfAbsent(usuarioId, k -> new ArrayDeque<>());
        synchronized (fila) {
            while (!fila.isEmpty() && agora - fila.peekFirst() > 60_000) {
                fila.pollFirst();
            }
            if (fila.size() >= limitePorMinuto) {
                throw new ApiException(HttpStatus.TOO_MANY_REQUESTS,
                    "Muitas perguntas em pouco tempo. Aguarde um instante.");
            }
            fila.addLast(agora);
        }
    }

    private IaResponse validar(String bruto) throws Exception {
        String json = bruto.trim();
        if (json.startsWith("```")) {
            json = json.replaceAll("(?s)^```[a-zA-Z]*\\s*|\\s*```$", "");
        }
        JsonNode no = mapper.readTree(json);
        String resposta = no.path("resposta").asText("").trim();
        if (resposta.isEmpty() || resposta.length() > 1200) {
            throw new IllegalArgumentException("Resposta fora do formato");
        }
        List<String> passos = new ArrayList<>();
        for (JsonNode p : no.path("passos")) {
            String texto = p.asText("").trim();
            if (!texto.isEmpty() && passos.size() < MAX_PASSOS) {
                passos.add(texto);
            }
        }
        return new IaResponse(resposta, passos);
    }
}