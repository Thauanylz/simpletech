package com.simpletech.api.dto;

import jakarta.validation.constraints.*;
import java.util.List;

public final class Dtos {

    private Dtos() {}

    public record RegistroRequest(
        @NotBlank @Size(max = 120) String nome,
        @NotBlank @Email @Size(max = 160) String email,
        @NotNull @Min(1) @Max(120) Integer idade,
        @NotBlank @Size(min = 8, max = 72) String senha) {}

    public record LoginRequest(@NotBlank @Email String email, @NotBlank String senha) {}

    public record AuthResponse(String token, String nome) {}

    public record CategoriaDto(Long id, String nome) {}

    public record ConteudoDto(Long id, String titulo, String resumo, String categoria) {}

    public record ConteudoDetalheDto(Long id, String titulo, String resumo, String categoria, List<String> passos) {}

    public record IaRequest(@NotBlank @Size(max = 500) String mensagem) {}

    public record IaResponse(String resposta, List<String> passos) {}

    public record ErroDto(String erro) {}
}
