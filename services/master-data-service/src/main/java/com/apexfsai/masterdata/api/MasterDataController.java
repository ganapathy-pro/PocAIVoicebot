package com.apexfsai.masterdata.api;

import com.apexfsai.common.api.ApiResponse;
import com.apexfsai.masterdata.domain.BrokerView;
import com.apexfsai.masterdata.domain.LobView;
import com.apexfsai.masterdata.domain.ReinsurerView;
import com.apexfsai.masterdata.service.MasterDataQueryService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/master")
public class MasterDataController {

    private final MasterDataQueryService service;

    public MasterDataController(MasterDataQueryService service) {
        this.service = service;
    }

    @GetMapping("/health")
    public ApiResponse<Map<String, String>> health() {
        return ApiResponse.ok(Map.of("status", "UP", "component", "apex.master-data"));
    }

    @GetMapping("/reinsurers")
    public ApiResponse<List<ReinsurerView>> reinsurers(@RequestParam(required = false) String type) {
        return ApiResponse.ok(service.listReinsurers(type));
    }

    @GetMapping("/brokers")
    public ApiResponse<List<BrokerView>> brokers() {
        return ApiResponse.ok(service.listBrokers());
    }

    @GetMapping("/lines-of-business")
    public ApiResponse<List<LobView>> linesOfBusiness() {
        return ApiResponse.ok(service.listLobs());
    }
}
