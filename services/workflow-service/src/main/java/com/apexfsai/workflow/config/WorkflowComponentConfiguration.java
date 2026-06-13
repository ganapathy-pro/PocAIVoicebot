package com.apexfsai.workflow.config;

import com.apexfsai.kernel.component.ComponentRegistry;
import com.apexfsai.workflow.component.WorkflowComponent;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class WorkflowComponentConfiguration {
    @Bean
    WorkflowComponent registerWorkflow(WorkflowComponent component, ComponentRegistry registry) {
        registry.register(component);
        return component;
    }
}
