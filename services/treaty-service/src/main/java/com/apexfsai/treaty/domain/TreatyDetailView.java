package com.apexfsai.treaty.domain;

import java.math.BigDecimal;
import java.util.List;

public record TreatyDetailView(
        TreatySummaryView treaty,
        List<ParticipantView> participants,
        BigDecimal commissionRate
) {
}
