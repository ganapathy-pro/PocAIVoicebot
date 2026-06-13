package com.apexfsai.workflow.api;

import com.apexfsai.common.api.ApiResponse;
import com.apexfsai.workflow.service.TreatyActivationWorkflowService;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.web.bind.annotation.*;

import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/workflow")
public class WorkflowController {

    private final TreatyActivationWorkflowService activationService;

    public WorkflowController(TreatyActivationWorkflowService activationService) {
        this.activationService = activationService;
    }

    @GetMapping("/health")
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of("status", "UP", "component", "apex.workflow"));
    }

    @PostMapping("/treaties/{id}/activation")
    public ApiResponse<JsonNode> startTreatyActivation(@PathVariable UUID id) {
        return ApiResponse.ok(activationService.startActivation(id));
    }
}
