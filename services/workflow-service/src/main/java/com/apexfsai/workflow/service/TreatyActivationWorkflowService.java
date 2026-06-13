package com.apexfsai.workflow.service;

import com.apexfsai.common.persistence.StoredProcedureCaller;
import com.apexfsai.common.persistence.TenantSessionExecutor;
import com.apexfsai.kernel.tenant.TenantContext;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ObjectNode;
import io.camunda.zeebe.client.ZeebeClient;
import io.camunda.zeebe.client.api.response.ProcessInstanceEvent;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;

import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
public class TreatyActivationWorkflowService {

    private static final Logger log = LoggerFactory.getLogger(TreatyActivationWorkflowService.class);

    private final JdbcTemplate jdbc;
    private final TenantSessionExecutor sessions;
    private final StoredProcedureCaller sp;
    private final ObjectMapper objectMapper;
    private final Optional<ZeebeClient> zeebeClient;
    private final boolean zeebeEnabled;

    public TreatyActivationWorkflowService(
            JdbcTemplate jdbc,
            TenantSessionExecutor sessions,
            StoredProcedureCaller sp,
            ObjectMapper objectMapper,
            @Autowired(required = false) ZeebeClient zeebeClient,
            @Value("${apex.workflow.zeebe.enabled:false}") boolean zeebeEnabled) {
        this.jdbc = jdbc;
        this.sessions = sessions;
        this.sp = sp;
        this.objectMapper = objectMapper;
        this.zeebeClient = Optional.ofNullable(zeebeClient);
        this.zeebeEnabled = zeebeEnabled;
    }

    public JsonNode startActivation(UUID treatyId) {
        UUID tenantId = TenantContext.requireTenantId();
        UUID actorId = TenantContext.userId().orElse(null);
        String businessKey = "treaty-" + tenantId + "-" + treatyId;

        UUID instanceId = sessions.execute(() -> {
            UUID id = UUID.randomUUID();
            jdbc.update(
                    """
                            INSERT INTO workflow.workflow_instances
                            (id, tenant_id, process_key, business_key, entity_type, entity_id, status, created_by)
                            VALUES (?, ?, 'treaty-approval', ?, 'treaty', ?, 'running', ?)
                            """,
                    id, tenantId, businessKey, treatyId, actorId);
            return id;
        });

        if (zeebeEnabled && zeebeClient.isPresent()) {
            try {
                ProcessInstanceEvent event = zeebeClient.get().newCreateInstanceCommand()
                        .bpmnProcessId("treaty-approval")
                        .latestVersion()
                        .variables(Map.of(
                                "tenantId", tenantId.toString(),
                                "treatyId", treatyId.toString(),
                                "businessKey", businessKey))
                        .send()
                        .join();
                sessions.executeVoid(() -> jdbc.update(
                        "UPDATE workflow.workflow_instances SET zeebe_instance_key = ? WHERE id = ?",
                        String.valueOf(event.getProcessInstanceKey()), instanceId));
                ObjectNode result = objectMapper.createObjectNode();
                result.put("mode", "zeebe");
                result.put("workflowInstanceId", instanceId.toString());
                result.put("zeebeInstanceKey", event.getProcessInstanceKey());
                result.put("status", "running");
                return result;
            } catch (Exception ex) {
                log.warn("Zeebe unavailable, falling back to synchronous activation: {}", ex.getMessage());
            }
        }

        JsonNode validation = sessions.execute(() -> sp.validateTreaty(tenantId, treatyId));
        if (!validation.path("valid").asBoolean(false)) {
            markFailed(instanceId, validation);
            return validation;
        }

        JsonNode activation = sessions.execute(() -> sp.activateTreaty(tenantId, treatyId, actorId));
        markCompleted(instanceId);
        ObjectNode result = objectMapper.createObjectNode();
        result.put("mode", "synchronous");
        result.put("workflowInstanceId", instanceId.toString());
        result.set("activation", activation);
        return result;
    }

    private void markCompleted(UUID instanceId) {
        sessions.executeVoid(() -> jdbc.update(
                "UPDATE workflow.workflow_instances SET status = 'completed', updated_at = now() WHERE id = ?",
                instanceId));
    }

    private void markFailed(UUID instanceId, JsonNode payload) {
        sessions.executeVoid(() -> jdbc.update(
                """
                        UPDATE workflow.workflow_instances
                        SET status = 'failed', updated_at = now()
                        WHERE id = ?
                        """,
                instanceId));
    }
}
