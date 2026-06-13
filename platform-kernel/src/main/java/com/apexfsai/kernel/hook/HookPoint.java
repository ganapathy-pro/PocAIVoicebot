package com.apexfsai.kernel.hook;

import com.fasterxml.jackson.databind.JsonNode;

/**
 * SAP BAdI-style extension point. Implementations registered per tenant in platform.hook_registrations.
 */
public interface HookPoint {

    String id();

    String componentId();

    HookType type();

    JsonNode execute(HookContext context);
}
