package com.simpletech.api.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import java.io.IOException;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpRequest.BodyPublishers;
import java.net.http.HttpResponse;
import java.net.http.HttpResponse.BodyHandlers;
import java.time.Duration;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.autoconfigure.condition.ConditionalOnProperty;
import org.springframework.stereotype.Component;

@Component
@ConditionalOnProperty(name = "ia.provedor", havingValue = "gemini")
public class ProvedorIaGemini implements ProvedorIa {

    private static final String URL_BASE = "https://generativelanguage.googleapis.com/v1beta/models/";

    private final HttpClient http = HttpClient.newBuilder().connectTimeout(Duration.ofSeconds(5)).build();
    private final ObjectMapper mapper = new ObjectMapper();
    private final String apiKey;
    private final String modelo;
    private final int timeoutSegundos;

    public ProvedorIaGemini(@Value("${gemini.api-key:}") String apiKey,
                            @Value("${gemini.modelo}") String modelo,
                            @Value("${ia.timeout-segundos}") int timeoutSegundos) {
        if (apiKey == null || apiKey.isBlank() || apiKey.startsWith("COLOQUE_AQUI")) {
            throw new IllegalStateException(
                "Defina gemini.api-key no application-local.properties (ou a variável GEMINI_API_KEY). "
                + "Para testar sem chave, use ia.provedor=simulado.");
        }
        this.apiKey = apiKey;
        this.modelo = modelo;
        this.timeoutSegundos = timeoutSegundos;
    }

    @Override
    public String responder(String instrucoes, String mensagem) {
        try {
            ObjectNode corpo = mapper.createObjectNode();
            corpo.putObject("systemInstruction").putArray("parts").addObject().put("text", instrucoes);

            ObjectNode conteudo = corpo.putArray("contents").addObject();
            conteudo.put("role", "user");
            conteudo.putArray("parts").addObject().put("text", mensagem);

            ObjectNode config = corpo.putObject("generationConfig");
            config.put("temperature", 0.3);
            config.put("maxOutputTokens", 2048);
            config.put("responseMimeType", "application/json");

            HttpRequest req = HttpRequest.newBuilder(URI.create(URL_BASE + modelo + ":generateContent"))
                .timeout(Duration.ofSeconds(timeoutSegundos))
                .header("Content-Type", "application/json")
                .header("x-goog-api-key", apiKey)
                .POST(BodyPublishers.ofString(mapper.writeValueAsString(corpo)))
                .build();

            HttpResponse<String> res = http.send(req, BodyHandlers.ofString());
            if (res.statusCode() != 200) {
                // Registra só o código HTTP: nunca a mensagem do usuário nem a chave
                throw new IllegalStateException("Gemini respondeu com HTTP " + res.statusCode());
            }

            String texto = mapper.readTree(res.body())
                .path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("");
            if (texto.isBlank()) {
                throw new IllegalStateException("Gemini devolveu resposta vazia");
            }
            return texto;
        } catch (InterruptedException e) {
            Thread.currentThread().interrupt();
            throw new IllegalStateException("Chamada ao Gemini interrompida", e);
        } catch (IOException e) {
            throw new IllegalStateException("Falha ao chamar o Gemini", e);
        }
    }
}