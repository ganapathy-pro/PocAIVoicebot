package com.apexfsai.treaty.domain;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

public record TreatySummaryView(
        UUID id,
        String reference,
        String name,
        Integer uwYear,
        String contractType,
        String lineOfBusiness,
        LocalDate validFrom,
        LocalDate validTo,
        String currencyCode,
        String auxStatus,
        BigDecimal estimatedPremium
) {
}
