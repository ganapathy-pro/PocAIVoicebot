package com.apexfsai.kernel;

import com.apexfsai.kernel.component.ComponentRegistry;
import com.apexfsai.kernel.config.LayeredConfigurationResolver;
import com.apexfsai.kernel.hook.HookExecutor;
import com.apexfsai.kernel.hook.HookRegistry;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class KernelAutoConfiguration {

    @Bean
    public ComponentRegistry componentRegistry() {
        return new ComponentRegistry();
    }

    @Bean
    public HookRegistry hookRegistry() {
        return new HookRegistry();
    }

    @Bean
    public HookExecutor hookExecutor(HookRegistry hookRegistry) {
        return new HookExecutor(hookRegistry);
    }

    @Bean
    public LayeredConfigurationResolver configurationResolver() {
        return new LayeredConfigurationResolver()
                .registerDefault("platform.version", "10.1.0")
                .registerDefault("treaty.reference.pattern", "{COMPANY}/{TYPE}/{LOB}/{YEAR}")
                .registerDefault("treaty.activation.requires-checker", "true");
    }
}
