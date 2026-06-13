package com.apexfsai.kernel.component;

import java.util.ArrayList;
import java.util.Collection;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Optional;

/**
 * In-memory component registry. Production loads from platform.components table.
 */
public class ComponentRegistry {

    private final Map<String, ApexComponent> components = new LinkedHashMap<>();

    public void register(ApexComponent component) {
        String id = component.descriptor().id();
        if (components.containsKey(id)) {
            throw new IllegalStateException("Component already registered: " + id);
        }
        components.put(id, component);
    }

    public Optional<ApexComponent> find(String componentId) {
        return Optional.ofNullable(components.get(componentId));
    }

    public Collection<ApexComponent> all() {
        return new ArrayList<>(components.values());
    }

    public boolean dependenciesSatisfied(String componentId) {
        return find(componentId)
                .map(c -> c.descriptor().dependencies().stream()
                        .allMatch(components::containsKey))
                .orElse(false);
    }
}
