package com.apexfsai.tenant.domain;

import java.util.UUID;

public record TenantView(
        UUID id,
        String slug,
        String name,
        String tier,
        String status,
        CompanyView defaultCompany
) {
}
