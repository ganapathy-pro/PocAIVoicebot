package com.apexfsai.treaty.api;

import com.apexfsai.common.api.ApiResponse;
import com.apexfsai.treaty.domain.TreatyDetailView;
import com.apexfsai.treaty.domain.TreatySummaryView;
import com.apexfsai.treaty.service.TreatyService;
import com.fasterxml.jackson.databind.JsonNode;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/treaties")
public class TreatyController {

    private final TreatyService treatyService;

    public TreatyController(TreatyService treatyService) {
        this.treatyService = treatyService;
    }

    @GetMapping("/health")
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of("status", "UP", "component", "apex.treaty"));
    }

    @GetMapping
    public ApiResponse<List<TreatySummaryView>> list(
            @RequestParam(required = false) String contractType,
            @RequestParam(required = false) String auxStatus) {
        return ApiResponse.ok(treatyService.list(contractType, auxStatus));
    }

    @GetMapping("/{id}")
    public ApiResponse<TreatyDetailView> get(@PathVariable UUID id) {
        return ApiResponse.ok(treatyService.get(id));
    }

    @PostMapping
    public ApiResponse<TreatySummaryView> create(@Valid @RequestBody CreateTreatyRequest request) {
        return ApiResponse.ok(treatyService.create(request));
    }

    @PostMapping("/{id}/validate")
    public ApiResponse<JsonNode> validate(@PathVariable UUID id) {
        return ApiResponse.ok(treatyService.validate(id));
    }

    @PostMapping("/{id}/submit-for-activation")
    public ApiResponse<JsonNode> submitForActivation(@PathVariable UUID id) {
        return ApiResponse.ok(treatyService.submitForActivation(id));
    }
}
