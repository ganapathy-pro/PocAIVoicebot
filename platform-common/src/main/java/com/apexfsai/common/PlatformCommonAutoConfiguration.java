package com.apexfsai.common;

import com.apexfsai.common.persistence.StoredProcedureCaller;
import com.apexfsai.common.persistence.TenantSessionExecutor;
import com.apexfsai.kernel.KernelAutoConfiguration;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.boot.autoconfigure.AutoConfiguration;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.jdbc.core.JdbcTemplate;

@AutoConfiguration
@Import({KernelAutoConfiguration.class})
public class PlatformCommonAutoConfiguration {

    @Bean
    public TenantSessionExecutor tenantSessionExecutor(JdbcTemplate jdbcTemplate) {
        return new TenantSessionExecutor(jdbcTemplate);
    }

    @Bean
    public ObjectMapper objectMapper() {
        return new ObjectMapper().findAndRegisterModules();
    }

    @Bean
    public StoredProcedureCaller storedProcedureCaller(JdbcTemplate jdbcTemplate, ObjectMapper objectMapper) {
        return new StoredProcedureCaller(jdbcTemplate, objectMapper);
    }
}
