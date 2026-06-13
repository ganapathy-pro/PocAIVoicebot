package com.apexfsai.treaty.config;

import com.apexfsai.kernel.component.ComponentRegistry;
import com.apexfsai.treaty.component.TreatyComponent;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.reactive.function.client.WebClient;

@Configuration
public class TreatyConfiguration {

    @Bean
    TreatyComponent registerTreaty(TreatyComponent component, ComponentRegistry registry) {
        registry.register(component);
        return component;
    }

    @Bean
    WebClient workflowWebClient(@Value("${apex.workflow.url:http://localhost:8084}") String baseUrl) {
        return WebClient.builder().baseUrl(baseUrl).build();
    }
}
