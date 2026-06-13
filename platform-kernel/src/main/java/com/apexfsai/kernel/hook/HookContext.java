package com.apexfsai.kernel.hook;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.JsonNodeFactory;

import java.util.Map;
import java.util.UUID;

public record HookContext(
        UUID tenantId,
        String hookId,
        String entityType,
        UUID entityId,
        Map<String, Object> payload
) {
    public JsonNode toJson() {
        return JsonNodeFactory.instance.objectNode()
                .put("tenantId", tenantId != null ? tenantId.toString() : null)
                .put("hookId", hookId)
                .put("entityType", entityType)
                .put("entityId", entityId != null ? entityId.toString() : null);
    }
}
