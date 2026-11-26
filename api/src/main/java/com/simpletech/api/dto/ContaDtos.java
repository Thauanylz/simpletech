package com.simpletech.api.dto;

import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

public class ContaDtos {

    public record ContaResponse(String nome, String email, Integer idade) {}

    public record AtualizarContaRequest(
            @NotBlank @Size(max = 100) String nome,
            @NotNull @Min(1) @Max(120) Integer idade) {}

    public record ExcluirContaRequest(@NotBlank String senha) {}
}