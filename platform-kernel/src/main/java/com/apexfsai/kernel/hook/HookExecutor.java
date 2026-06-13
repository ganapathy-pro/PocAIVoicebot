package com.apexfsai.kernel.hook;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.node.JsonNodeFactory;

import java.util.ArrayList;
import java.util.List;
import java.util.Optional;

/**
 * Executes registered hooks in order. Default: pass-through when no implementation.
 */
public class HookExecutor {

    private final HookRegistry registry;

    public HookExecutor(HookRegistry registry) {
        this.registry = registry;
    }

    public JsonNode execute(HookContext context) {
        List<HookPoint> hooks = registry.findByHookId(context.hookId());
        if (hooks.isEmpty()) {
            return JsonNodeFactory.instance.objectNode().put("status", "skipped");
        }
        JsonNode result = context.toJson();
        for (HookPoint hook : hooks) {
            result = hook.execute(context);
        }
        return result;
    }
}
