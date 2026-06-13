package com.apexfsai.tenant.api;

import com.apexfsai.common.api.ApiResponse;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
public class VersionController {

    @Value("${apex.platform.version:10.1.0}")
    private String platformVersion;

    @GetMapping("/version")
    public ApiResponse<Map<String, String>> version() {
        return ApiResponse.ok(Map.of(
                "product", "APEX FS-AI",
                "platformVersion", platformVersion,
                "component", "apex.tenant",
                "architecture", "component-based"
        ));
    }
}
