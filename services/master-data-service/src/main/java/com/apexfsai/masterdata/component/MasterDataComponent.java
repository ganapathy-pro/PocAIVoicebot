package com.apexfsai.masterdata.component;

import com.apexfsai.kernel.component.*;
import com.apexfsai.kernel.config.ConfigurationKey;
import com.apexfsai.kernel.config.ConfigurationScope;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;

@Component
public class MasterDataComponent implements ApexComponent {
    @Override
    public ComponentDescriptor descriptor() {
        return new ComponentDescriptor(
                "apex.master-data", "10.1.0", "Master Data Component",
                ComponentType.BUSINESS, Set.of("apex.tenant"),
                List.of("master"), List.of());
    }

    @Override
    public List<ConfigurationKey> configurationKeys() {
        return List.of(new ConfigurationKey(
                "master.reinsurer.code.pattern", ConfigurationScope.TENANT, "{CODE}", "Reinsurer code pattern"));
    }
}
