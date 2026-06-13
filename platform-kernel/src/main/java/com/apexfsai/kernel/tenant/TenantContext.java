package com.apexfsai.kernel.tenant;

import java.util.Optional;
import java.util.UUID;

/**
 * Thread-local tenant context for RLS session variables.
 */
public final class TenantContext {

    private static final ThreadLocal<Holder> CURRENT = new ThreadLocal<>();

    private TenantContext() {
    }

    public static void set(UUID tenantId, UUID userId, UUID companyId, UUID branchId) {
        CURRENT.set(new Holder(tenantId, userId, companyId, branchId));
    }

    public static void clear() {
        CURRENT.remove();
    }

    public static UUID requireTenantId() {
        return tenantId().orElseThrow(() -> new IllegalStateException("tenant_id not set"));
    }

    public static Optional<UUID> tenantId() {
        return Optional.ofNullable(CURRENT.get()).map(Holder::tenantId);
    }

    public static Optional<UUID> userId() {
        return Optional.ofNullable(CURRENT.get()).map(Holder::userId);
    }

    public static Optional<UUID> companyId() {
        return Optional.ofNullable(CURRENT.get()).map(Holder::companyId);
    }

    public static Optional<UUID> branchId() {
        return Optional.ofNullable(CURRENT.get()).map(Holder::branchId);
    }

    private record Holder(UUID tenantId, UUID userId, UUID companyId, UUID branchId) {
    }
}
