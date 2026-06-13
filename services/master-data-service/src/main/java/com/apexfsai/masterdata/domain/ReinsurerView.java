package com.apexfsai.masterdata.domain;

import java.util.UUID;

public record ReinsurerView(
        UUID id,
        String code,
        String name,
        String countryCode,
        String rating,
        String partnerType,
        boolean active
) {
}
