package com.apexfsai.common.persistence;

import org.springframework.jdbc.core.JdbcTemplate;

import com.apexfsai.kernel.tenant.TenantContext;

import java.util.UUID;
import java.util.function.Supplier;

/**
 * Sets PostgreSQL session variables for RLS before JDBC operations.
 */
public class TenantSessionExecutor {

    private final JdbcTemplate jdbcTemplate;

    public TenantSessionExecutor(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public <T> T execute(Supplier<T> action) {
        UUID tenantId = TenantContext.requireTenantId();
        UUID userId = TenantContext.userId().orElse(null);
        jdbcTemplate.execute("SELECT set_config('app.tenant_id', '" + tenantId + "', true)");
        if (userId != null) {
            jdbcTemplate.execute("SELECT set_config('app.user_id', '" + userId + "', true)");
        }
        return action.get();
    }

    public void executeVoid(Runnable action) {
        execute(() -> {
            action.run();
            return null;
        });
    }
}
