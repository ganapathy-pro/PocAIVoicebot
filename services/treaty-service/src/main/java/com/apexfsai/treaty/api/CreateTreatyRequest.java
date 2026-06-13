package com.apexfsai.treaty.api;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDate;

public record CreateTreatyRequest(
        @NotBlank String reference,
        @NotBlank String name,
        @NotNull Integer uwYear,
        @NotBlank String contractType,
        @NotBlank String lineOfBusiness,
        @NotNull LocalDate validFrom,
        @NotNull LocalDate validTo,
        String currencyCode,
        BigDecimal estimatedPremium
) {
}
