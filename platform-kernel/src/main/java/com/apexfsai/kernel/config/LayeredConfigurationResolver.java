package com.apexfsai.kernel.config;

import com.apexfsai.kernel.component.TenantScope;

import java.util.HashMap;
import java.util.Map;
import java.util.Optional;

/**
 * Layered configuration: GLOBAL → TENANT → COMPANY → BRANCH → COMPONENT.
 * Week 1 in-memory; production loads from platform.configuration_entries.
 */
public class LayeredConfigurationResolver implements ConfigurationResolver {

    private final Map<String, String> globalDefaults = new HashMap<>();

    public LayeredConfigurationResolver registerDefault(String key, String value) {
        globalDefaults.put(key, value);
        return this;
    }

    @Override
    public Optional<String> resolve(TenantScope scope, String componentId, String key) {
        return Optional.ofNullable(globalDefaults.get(key));
    }
}
