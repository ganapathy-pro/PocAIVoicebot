package com.apexfsai.kernel.component;

import java.util.UUID;

public record TenantScope(UUID tenantId, UUID companyId, UUID branchId) {

    public static TenantScope tenantOnly(UUID tenantId) {
        return new TenantScope(tenantId, null, null);
    }
}
