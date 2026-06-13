package com.apexfsai.treaty.domain;

import java.math.BigDecimal;
import java.util.UUID;

public record ParticipantView(
        UUID id,
        UUID reinsurerId,
        String reinsurerCode,
        String reinsurerName,
        BigDecimal sharePct,
        boolean leader
) {
}
