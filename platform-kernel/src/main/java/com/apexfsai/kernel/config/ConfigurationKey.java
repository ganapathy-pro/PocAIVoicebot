package com.apexfsai.kernel.config;

public record ConfigurationKey(
        String key,
        ConfigurationScope scope,
        String defaultValue,
        String description
) {
}
