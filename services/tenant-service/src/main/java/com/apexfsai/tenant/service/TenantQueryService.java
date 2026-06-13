package com.apexfsai.tenant.service;

import com.apexfsai.kernel.tenant.TenantContext;
import com.apexfsai.tenant.domain.CompanyView;
import com.apexfsai.tenant.domain.TenantView;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.UUID;

@Service
public class TenantQueryService {

    private final JdbcTemplate jdbcTemplate;

    public TenantQueryService(JdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    public TenantView getCurrentTenant() {
        UUID tenantId = TenantContext.requireTenantId();
        return jdbcTemplate.query("""
                        SELECT t.id, t.slug, t.name, t.tier, t.status,
                               c.id AS company_id, c.code, c.name, c.country_code, c.currency_code
                        FROM platform.tenants t
                        LEFT JOIN platform.companies c ON c.tenant_id = t.id AND c.is_default = true
                        WHERE t.id = ?
                        """,
                rs -> {
                    if (!rs.next()) {
                        throw new IllegalStateException("Tenant not found: " + tenantId);
                    }
                    CompanyView company = null;
                    if (rs.getObject("company_id") != null) {
                        company = new CompanyView(
                                rs.getObject("company_id", UUID.class),
                                rs.getString("code"),
                                rs.getString("name"),
                                rs.getString("country_code"),
                                rs.getString("currency_code")
                        );
                    }
                    return new TenantView(
                            rs.getObject("id", UUID.class),
                            rs.getString("slug"),
                            rs.getString("name"),
                            rs.getString("tier"),
                            rs.getString("status"),
                            company
                    );
                },
                tenantId);
    }
}
