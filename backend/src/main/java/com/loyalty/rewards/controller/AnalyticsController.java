package com.loyalty.rewards.controller;

import com.loyalty.rewards.service.AnalyticsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Map;

@RestController
@RequestMapping("/api/v1/analytics")
@RequiredArgsConstructor
@Tag(name = "Analytics & Coalition APIs", description = "Endpoints for programme analytics and ROI metrics")
public class AnalyticsController {

    private final AnalyticsService analyticsService;

    @GetMapping("/roi")
    @Operation(summary = "Programme ROI", description = "Get programme ROI and key engagement metrics")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "ROI metrics retrieved successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(type = "object"),
                examples = @ExampleObject(value = "{ \"totalPointsIssued\": 500000, \"totalPointsRedeemed\": 320000, \"redemptionRate\": 0.64, \"roi\": 2.35, \"activeMembers\": 4500, \"avgPointsPerMember\": 111.11 }"))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> getProgrammeRoi() {
        return ResponseEntity.ok(analyticsService.getProgrammeRoi());
    }

    @GetMapping("/tier")
    @Operation(summary = "Tier distribution", description = "Get member tier distribution breakdown")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Tier distribution retrieved successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(type = "object"),
                examples = @ExampleObject(value = "{ \"bronze\": 1200, \"silver\": 1800, \"gold\": 1000, \"platinum\": 500 }"))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> getTierDistribution() {
        return ResponseEntity.ok(analyticsService.getTierDistribution());
    }
}
