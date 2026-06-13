package com.apexfsai.tenant.config;

import com.apexfsai.kernel.component.ApexComponent;
import com.apexfsai.kernel.component.ComponentRegistry;
import com.apexfsai.tenant.component.TenantComponent;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TenantComponentConfiguration {

    @Bean
    public ApexComponent tenantApexComponent(TenantComponent tenantComponent, ComponentRegistry registry) {
        registry.register(tenantComponent);
        return tenantComponent;
    }
}
