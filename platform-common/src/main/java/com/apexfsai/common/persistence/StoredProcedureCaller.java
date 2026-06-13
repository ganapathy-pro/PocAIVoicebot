package com.apexfsai.common.persistence;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Component
public class StoredProcedureCaller {

    private final JdbcTemplate jdbcTemplate;
    private final ObjectMapper objectMapper;

    public StoredProcedureCaller(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
        this.jdbcTemplate = jdbcTemplate;
        this.objectMapper = objectMapper;
    }

    public JsonNode validateTreaty(UUID tenantId, UUID treatyId) {
        String json = jdbcTemplate.queryForObject(
                "SELECT treaty.sp_validate_treaty(?::uuid, ?::uuid)::text",
                String.class,
                tenantId,
                treatyId);
        return parse(json);
    }

    public JsonNode activateTreaty(UUID tenantId, UUID treatyId, UUID actorId) {
        String json = jdbcTemplate.queryForObject(
                "SELECT treaty.sp_activate_treaty(?::uuid, ?::uuid, ?::uuid)::text",
                String.class,
                tenantId,
                treatyId,
                actorId);
        return parse(json);
    }

    private JsonNode parse(String json) {
        try {
            return objectMapper.readTree(json);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException("Invalid JSON from stored procedure", e);
        }
    }
}
