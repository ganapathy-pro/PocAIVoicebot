package com.apexfsai.tenant.api;

import com.apexfsai.common.api.ApiResponse;
import com.apexfsai.common.persistence.TenantSessionExecutor;
import com.apexfsai.tenant.domain.TenantView;
import com.apexfsai.tenant.service.TenantQueryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/tenant")
public class TenantController {

    private final TenantQueryService tenantQueryService;
    private final TenantSessionExecutor sessionExecutor;

    public TenantController(TenantQueryService tenantQueryService, TenantSessionExecutor sessionExecutor) {
        this.tenantQueryService = tenantQueryService;
        this.sessionExecutor = sessionExecutor;
    }

    @GetMapping("/current")
    public ApiResponse<TenantView> current() {
        TenantView view = sessionExecutor.execute(tenantQueryService::getCurrentTenant);
        return ApiResponse.ok(view);
    }
}
