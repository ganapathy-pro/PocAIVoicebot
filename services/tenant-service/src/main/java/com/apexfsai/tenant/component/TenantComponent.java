package com.apexfsai.tenant.component;

import com.apexfsai.kernel.component.ApexComponent;
import com.apexfsai.kernel.component.ComponentDescriptor;
import com.apexfsai.kernel.component.ComponentType;
import com.apexfsai.kernel.config.ConfigurationKey;
import com.apexfsai.kernel.config.ConfigurationScope;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Set;

@Component
public class TenantComponent implements ApexComponent {

    @Override
    public ComponentDescriptor descriptor() {
        return new ComponentDescriptor(
                "apex.tenant",
                "10.1.0",
                "Tenant & Platform Component",
                ComponentType.BUSINESS,
                Set.of(),
                List.of("platform"),
                List.of("platform.sp_seed_demo", "platform.sp_set_tenant_context")
        );
    }

    @Override
    public Collection<ConfigurationKey> configurationKeys() {
        return List.of(
                new ConfigurationKey("platform.version", ConfigurationScope.GLOBAL, "10.1.0", "Platform release"),
                new ConfigurationKey("tenant.default-tier", ConfigurationScope.TENANT, "professional", "Default SaaS tier")
        );
    }
}
