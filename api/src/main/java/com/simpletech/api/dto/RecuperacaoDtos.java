package com.simpletech.api.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class RecuperacaoDtos {

    public record EsqueciSenhaRequest(@NotBlank @Email String email) {}

    public record RedefinirSenhaRequest(
            @NotBlank String token,
            @NotBlank @Size(min = 8, max = 72) String novaSenha) {}
}
