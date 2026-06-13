package com.apexfsai.kernel.component;

import java.util.UUID;

public record ComponentContext(
        UUID tenantId,
        String componentId
) {
}
