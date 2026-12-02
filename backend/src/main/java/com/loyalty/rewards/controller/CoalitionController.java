package com.loyalty.rewards.controller;

import com.loyalty.rewards.dto.CoalitionEarnDto;
import com.loyalty.rewards.dto.CoalitionRedeemDto;
import com.loyalty.rewards.entity.PointsLedger;
import com.loyalty.rewards.service.CoalitionService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/v1/coalition")
@RequiredArgsConstructor
@Tag(name = "Analytics & Coalition APIs", description = "Endpoints for partner coalition earn & redeem integrations")
public class CoalitionController {

    private final CoalitionService coalitionService;

    @PostMapping("/earn")
    @Operation(summary = "Coalition earn event", description = "Partner POS sends earn event to coalition hub; hub converts to programme points and credits member balance")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Coalition earn event processed successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = PointsLedger.class),
                examples = @ExampleObject(value = "{ \"ledgerId\": \"770e8400-e29b-41d4-a716-446655440000\", \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"programmeId\": \"550e8400-e29b-41d4-a716-446655440000\", \"eventType\": \"COALITION_EARN\", \"points\": 200, \"referenceId\": \"COAL-TXN-001\", \"earnDate\": \"2024-01-15\", \"expiryDate\": \"2025-01-15\", \"createdAt\": \"2024-01-15T10:30:00\", \"agentId\": null }"))),
        @ApiResponse(responseCode = "400", description = "Invalid request payload or validation failed"),
        @ApiResponse(responseCode = "404", description = "Partner or member not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<PointsLedger> coalitionEarn(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Coalition earn event payload", content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = CoalitionEarnDto.class),
                examples = @ExampleObject(value = "{ \"partnerId\": \"660e8400-e29b-41d4-a716-446655440000\", \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"partnerPoints\": 200.50, \"transactionId\": \"COAL-TXN-001\" }")))
            @Valid @RequestBody CoalitionEarnDto dto) {
        return new ResponseEntity<>(coalitionService.processCoalitionEarn(dto), HttpStatus.CREATED);
    }

    @PostMapping("/redeem")
    @Operation(summary = "Coalition redemption", description = "Member redeems programme points at partner brand; hub debits member balance")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Coalition redemption processed successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = PointsLedger.class),
                examples = @ExampleObject(value = "{ \"ledgerId\": \"770e8400-e29b-41d4-a716-446655440001\", \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"programmeId\": \"550e8400-e29b-41d4-a716-446655440000\", \"eventType\": \"COALITION_REDEEM\", \"points\": -5000, \"referenceId\": null, \"earnDate\": \"2024-01-15\", \"expiryDate\": null, \"createdAt\": \"2024-01-15T10:30:00\", \"agentId\": null }"))),
        @ApiResponse(responseCode = "400", description = "Invalid request payload, validation failed, or insufficient balance"),
        @ApiResponse(responseCode = "404", description = "Partner or member not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<PointsLedger> coalitionRedeem(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Coalition redemption payload", content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = CoalitionRedeemDto.class),
                examples = @ExampleObject(value = "{ \"partnerId\": \"660e8400-e29b-41d4-a716-446655440000\", \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"pointsToRedeem\": 5000 }")))
            @Valid @RequestBody CoalitionRedeemDto dto) {
        return new ResponseEntity<>(coalitionService.processCoalitionRedeem(dto), HttpStatus.CREATED);
    }
}
