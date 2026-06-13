package com.apexfsai.treaty.component;

import com.apexfsai.kernel.component.*;
import com.apexfsai.kernel.config.ConfigurationKey;
import com.apexfsai.kernel.config.ConfigurationScope;
import com.apexfsai.kernel.hook.HookPoint;
import com.apexfsai.kernel.hook.HookType;
import org.springframework.stereotype.Component;

import java.util.Collection;
import java.util.List;
import java.util.Set;

@Component
public class TreatyComponent implements ApexComponent {
    @Override
    public ComponentDescriptor descriptor() {
        return new ComponentDescriptor(
                "apex.treaty", "10.1.0", "Treaty Management Component",
                ComponentType.BUSINESS,
                Set.of("apex.tenant", "apex.master-data", "apex.workflow"),
                List.of("treaty"),
                List.of("treaty.sp_validate_treaty", "treaty.sp_activate_treaty"));
    }

    @Override
    public Collection<ConfigurationKey> configurationKeys() {
        return List.of(
                new ConfigurationKey("treaty.reference.pattern", ConfigurationScope.TENANT,
                        "{COMPANY}/{TYPE}/{LOB}/{YEAR}", "Treaty reference pattern"),
                new ConfigurationKey("treaty.activation.requires-checker", ConfigurationScope.TENANT,
                        "true", "Require checker on activation"));
    }

    @Override
    public Collection<HookPoint> hookPoints() {
        return List.of(new HookPoint() {
            @Override
            public String id() {
                return "treaty.before-validate";
            }

            @Override
            public String componentId() {
                return "apex.treaty";
            }

            @Override
            public HookType type() {
                return HookType.BEFORE_VALIDATE;
            }

            @Override
            public com.fasterxml.jackson.databind.JsonNode execute(
                    com.apexfsai.kernel.hook.HookContext context) {
                return context.toJson();
            }
        });
    }
}
