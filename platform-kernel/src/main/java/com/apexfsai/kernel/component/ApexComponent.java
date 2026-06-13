package com.apexfsai.kernel.component;

import java.util.Collection;
import java.util.Collections;
import java.util.List;

/**
 * SAP-style business component contract. Each microservice exposes one primary component.
 */
public interface ApexComponent {

    ComponentDescriptor descriptor();

    default void onLoad(ComponentContext context) {
    }

    default void onEnable(TenantScope scope) {
    }

    default void onDisable(TenantScope scope) {
    }

    default Collection<HookPoint> hookPoints() {
        return Collections.emptyList();
    }

    default Collection<ConfigurationKey> configurationKeys() {
        return Collections.emptyList();
    }
}
