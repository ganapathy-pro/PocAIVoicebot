package com.apexfsai.masterdata.config;

import com.apexfsai.kernel.component.ComponentRegistry;
import com.apexfsai.masterdata.component.MasterDataComponent;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class MasterDataComponentConfiguration {
    @Bean
    MasterDataComponent registerMasterData(MasterDataComponent component, ComponentRegistry registry) {
        registry.register(component);
        return component;
    }
}
