package com.apexfsai.common.security;

import com.apexfsai.kernel.tenant.TenantContext;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.UUID;

/**
 * Extracts tenant context from headers (dev) or JWT claims (prod).
 * Headers: X-Tenant-Id, X-User-Id, X-Company-Id, X-Branch-Id
 */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 10)
public class TenantContextFilter extends OncePerRequestFilter {

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
            throws ServletException, IOException {
        try {
            String tenantHeader = request.getHeader("X-Tenant-Id");
            if (tenantHeader != null && !tenantHeader.isBlank()) {
                UUID tenantId = UUID.fromString(tenantHeader);
                UUID userId = parseOptionalUuid(request.getHeader("X-User-Id"));
                UUID companyId = parseOptionalUuid(request.getHeader("X-Company-Id"));
                UUID branchId = parseOptionalUuid(request.getHeader("X-Branch-Id"));
                TenantContext.set(tenantId, userId, companyId, branchId);
            }
            filterChain.doFilter(request, response);
        } finally {
            TenantContext.clear();
        }
    }

    private static UUID parseOptionalUuid(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        return UUID.fromString(value);
    }
}
