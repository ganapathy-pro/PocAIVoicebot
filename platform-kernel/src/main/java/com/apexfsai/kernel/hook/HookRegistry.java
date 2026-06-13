package com.apexfsai.kernel.hook;

import java.util.ArrayList;
import java.util.List;
import java.util.UUID;
import java.util.concurrent.CopyOnWriteArrayList;

public class HookRegistry {

    private final List<RegisteredHook> registrations = new CopyOnWriteArrayList<>();

    public void register(UUID tenantId, HookPoint implementation, int priority) {
        registrations.add(new RegisteredHook(tenantId, implementation, priority));
    }

    public List<HookPoint> findByHookId(String hookId) {
        return registrations.stream()
                .filter(r -> r.implementation().id().equals(hookId))
                .sorted((a, b) -> Integer.compare(a.priority(), b.priority()))
                .map(RegisteredHook::implementation)
                .toList();
    }

    private record RegisteredHook(UUID tenantId, HookPoint implementation, int priority) {
    }
}
