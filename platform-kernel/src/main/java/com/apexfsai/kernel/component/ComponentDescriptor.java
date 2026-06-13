package com.apexfsai.kernel.component;

import java.util.List;
import java.util.Set;

public record ComponentDescriptor(
        String id,
        String version,
        String name,
        ComponentType type,
        Set<String> dependencies,
        List<String> schemas,
        List<String> storedProcedures
) {
}
