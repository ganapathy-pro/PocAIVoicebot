package com.apexfsai.tenant.domain;

import java.util.UUID;

public record CompanyView(
        UUID id,
        String code,
        String name,
        String countryCode,
        String currencyCode
) {
}
