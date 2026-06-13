package com.apexfsai.kernel.component;

import org.junit.jupiter.api.Test;

import java.util.Set;

import static org.junit.jupiter.api.Assertions.assertTrue;

class ComponentRegistryTest {

    @Test
    void registersAndResolvesDependencies() {
        ComponentRegistry registry = new ComponentRegistry();
        registry.register(() -> new ComponentDescriptor(
                "apex.tenant", "10.1.0", "Tenant", ComponentType.BUSINESS, Set.of(), java.util.List.of("platform"), java.util.List.of()));
        registry.register(() -> new ComponentDescriptor(
                "apex.treaty", "10.1.0", "Treaty", ComponentType.BUSINESS,
                Set.of("apex.tenant"), java.util.List.of("treaty"), java.util.List.of("treaty.sp_validate_treaty")));

        assertTrue(registry.dependenciesSatisfied("apex.treaty"));
    }
}
