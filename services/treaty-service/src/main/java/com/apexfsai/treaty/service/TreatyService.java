package com.apexfsai.treaty.service;

import com.apexfsai.common.persistence.StoredProcedureCaller;
import com.apexfsai.common.persistence.TenantSessionExecutor;
import com.apexfsai.kernel.hook.HookContext;
import com.apexfsai.kernel.hook.HookExecutor;
import com.apexfsai.kernel.tenant.TenantContext;
import com.apexfsai.treaty.api.CreateTreatyRequest;
import com.apexfsai.treaty.domain.ParticipantView;
import com.apexfsai.treaty.domain.TreatyDetailView;
import com.apexfsai.treaty.domain.TreatySummaryView;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;

import java.math.BigDecimal;
import java.sql.ResultSet;
import java.sql.SQLException;
import java.time.LocalDate;
import java.util.*;

@Service
public class TreatyService {

    private final JdbcTemplate jdbc;
    private final TenantSessionExecutor sessions;
    private final StoredProcedureCaller sp;
    private final HookExecutor hookExecutor;
    private final WebClient workflowClient;

    public TreatyService(
            JdbcTemplate jdbc,
            TenantSessionExecutor sessions,
            StoredProcedureCaller sp,
            HookExecutor hookExecutor,
            WebClient workflowWebClient) {
        this.jdbc = jdbc;
        this.sessions = sessions;
        this.sp = sp;
        this.hookExecutor = hookExecutor;
        this.workflowClient = workflowWebClient;
    }

    public List<TreatySummaryView> list(String contractType, String auxStatus) {
        return sessions.execute(() -> {
            StringBuilder sql = new StringBuilder("""
                    SELECT id, reference, name, uw_year, contract_type, line_of_business,
                           valid_from, valid_to, currency_code, aux_status, estimated_premium
                    FROM treaty.treaties WHERE 1=1
                    """);
            List<Object> args = new ArrayList<>();
            if (contractType != null && !contractType.isBlank()) {
                sql.append(" AND contract_type = ?");
                args.add(contractType);
            }
            if (auxStatus != null && !auxStatus.isBlank()) {
                sql.append(" AND aux_status = ?");
                args.add(auxStatus);
            }
            sql.append(" ORDER BY reference");
            return jdbc.query(sql.toString(), this::mapSummary, args.toArray());
        });
    }

    public TreatyDetailView get(UUID id) {
        return sessions.execute(() -> {
            TreatySummaryView summary = jdbc.query(
                    """
                            SELECT id, reference, name, uw_year, contract_type, line_of_business,
                                   valid_from, valid_to, currency_code, aux_status, estimated_premium
                            FROM treaty.treaties WHERE id = ?
                            """,
                    rs -> rs.next() ? mapSummary(rs, 0) : null,
                    id);
            if (summary == null) {
                throw new IllegalStateException("Treaty not found: " + id);
            }
            List<ParticipantView> participants = jdbc.query(
                    """
                            SELECT p.id, p.reinsurer_id, r.code, r.name, p.share_pct, p.is_leader
                            FROM treaty.participants p
                            JOIN master.reinsurers r ON r.id = p.reinsurer_id
                            WHERE p.treaty_id = ?
                            ORDER BY p.is_leader DESC, r.name
                            """,
                    (rs, i) -> new ParticipantView(
                            rs.getObject("id", UUID.class),
                            rs.getObject("reinsurer_id", UUID.class),
                            rs.getString("code"),
                            rs.getString("name"),
                            rs.getBigDecimal("share_pct"),
                            rs.getBoolean("is_leader")),
                    id);
            BigDecimal commission = jdbc.query(
                    "SELECT rate_pct FROM treaty.commission_rules WHERE treaty_id = ? LIMIT 1",
                    rs -> rs.next() ? rs.getBigDecimal("rate_pct") : null,
                    id);
            return new TreatyDetailView(summary, participants, commission);
        });
    }

    public TreatySummaryView create(CreateTreatyRequest req) {
        return sessions.execute(() -> {
            UUID id = UUID.randomUUID();
            jdbc.update(
                    """
                            INSERT INTO treaty.treaties
                            (id, tenant_id, reference, name, uw_year, contract_type, line_of_business,
                             valid_from, valid_to, currency_code, aux_status, estimated_premium, created_by)
                            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 'not_valid', ?, ?)
                            """,
                    id,
                    TenantContext.requireTenantId(),
                    req.reference(),
                    req.name(),
                    req.uwYear(),
                    req.contractType(),
                    req.lineOfBusiness(),
                    req.validFrom(),
                    req.validTo(),
                    req.currencyCode() != null ? req.currencyCode() : "AED",
                    req.estimatedPremium(),
                    TenantContext.userId().orElse(null));
            return get(id).treaty();
        });
    }

    public JsonNode validate(UUID treatyId) {
        UUID tenantId = TenantContext.requireTenantId();
        hookExecutor.execute(new HookContext(
                tenantId, "treaty.before-validate", "treaty", treatyId, Map.of()));
        return sessions.execute(() -> sp.validateTreaty(tenantId, treatyId));
    }

    public JsonNode submitForActivation(UUID treatyId) {
        JsonNode validation = validate(treatyId);
        if (!validation.path("valid").asBoolean(false)) {
            return validation;
        }
        UUID tenantId = TenantContext.requireTenantId();
        sessions.executeVoid(() -> jdbc.update(
                "UPDATE treaty.treaties SET aux_status = 'on_hold', updated_at = now() WHERE id = ?",
                treatyId));

        try {
            return workflowClient.post()
                    .uri("/workflow/treaties/{id}/activation", treatyId)
                    .header("X-Tenant-Id", tenantId.toString())
                    .retrieve()
                    .bodyToMono(JsonNode.class)
                    .blockOptional()
                    .orElse(validation);
        } catch (Exception ex) {
            return sessions.execute(() -> sp.activateTreaty(
                    tenantId, treatyId, TenantContext.userId().orElse(null)));
        }
    }

    private TreatySummaryView mapSummary(ResultSet rs, int row) throws SQLException {
        return new TreatySummaryView(
                rs.getObject("id", UUID.class),
                rs.getString("reference"),
                rs.getString("name"),
                rs.getInt("uw_year"),
                rs.getString("contract_type"),
                rs.getString("line_of_business"),
                rs.getObject("valid_from", LocalDate.class),
                rs.getObject("valid_to", LocalDate.class),
                rs.getString("currency_code"),
                rs.getString("aux_status"),
                rs.getBigDecimal("estimated_premium"));
    }
}
