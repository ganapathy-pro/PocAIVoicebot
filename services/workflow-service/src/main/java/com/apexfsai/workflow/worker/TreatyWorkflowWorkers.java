package com.apexfsai.workflow.worker;

import com.apexfsai.common.persistence.StoredProcedureCaller;
import com.apexfsai.common.persistence.TenantSessionExecutor;
import com.apexfsai.kernel.tenant.TenantContext;
import io.camunda.zeebe.client.api.response.ActivatedJob;
import io.camunda.zeebe.spring.client.annotation.JobWorker;
import io.camunda.zeebe.spring.client.annotation.Variable;
import org.springframework.stereotype.Component;

import java.util.Map;
import java.util.UUID;

@Component
public class TreatyWorkflowWorkers {

    private final StoredProcedureCaller sp;
    private final TenantSessionExecutor sessions;

    public TreatyWorkflowWorkers(StoredProcedureCaller sp, TenantSessionExecutor sessions) {
        this.sp = sp;
        this.sessions = sessions;
    }

    @JobWorker(type = "validate-treaty", autoComplete = true)
    public Map<String, Object> validateTreaty(
            ActivatedJob job,
            @Variable String tenantId,
            @Variable String treatyId) {
        UUID tid = UUID.fromString(tenantId);
        UUID treaty = UUID.fromString(treatyId);
        TenantContext.set(tid, null, null, null);
        try {
            var result = sessions.execute(() -> sp.validateTreaty(tid, treaty));
            return Map.of("valid", result.path("valid").asBoolean(false), "validation", result.toString());
        } finally {
            TenantContext.clear();
        }
    }

    @JobWorker(type = "activate-treaty", autoComplete = true)
    public Map<String, Object> activateTreaty(
            ActivatedJob job,
            @Variable String tenantId,
            @Variable String treatyId) {
        UUID tid = UUID.fromString(tenantId);
        UUID treaty = UUID.fromString(treatyId);
        TenantContext.set(tid, null, null, null);
        try {
            var result = sessions.execute(() -> sp.activateTreaty(tid, treaty, null));
            return Map.of("success", result.path("success").asBoolean(false), "activation", result.toString());
        } finally {
            TenantContext.clear();
        }
    }
}
