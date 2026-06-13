package com.apexfsai.workflow.component;

import com.apexfsai.kernel.component.*;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;

@Component
public class WorkflowComponent implements ApexComponent {
    @Override
    public ComponentDescriptor descriptor() {
        return new ComponentDescriptor(
                "apex.workflow", "10.1.0", "Workflow Orchestration Component",
                ComponentType.TECHNICAL,
                Set.of("apex.tenant", "apex.treaty"),
                List.of("workflow"),
                List.of());
    }
}
