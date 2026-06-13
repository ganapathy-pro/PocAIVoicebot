package com.apexfsai.kernel.config;

import com.apexfsai.kernel.component.TenantScope;

import java.util.Optional;

public interface ConfigurationResolver {

    Optional<String> resolve(TenantScope scope, String componentId, String key);
}
