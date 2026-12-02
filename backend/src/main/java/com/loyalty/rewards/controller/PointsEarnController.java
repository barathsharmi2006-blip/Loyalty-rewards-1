package com.loyalty.rewards.controller;

import com.loyalty.rewards.dto.EarnRequestDto;
import com.loyalty.rewards.entity.PointsLedger;
import com.loyalty.rewards.service.PointsService;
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
@RequestMapping("/api/v1/earn")
@RequiredArgsConstructor
@Tag(name = "Member & Earn APIs", description = "Endpoints for issuing earn events")
public class PointsEarnController {

    private final PointsService pointsService;

    @PostMapping
    @Operation(summary = "Issue earn event", description = "Issues points earn event from POS or transaction system, validates duplicates and earn caps, and updates DB ledger & balance immediately")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Earn event recorded successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = PointsLedger.class),
                examples = @ExampleObject(value = "{ \"ledgerId\": \"770e8400-e29b-41d4-a716-446655440000\", \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"programmeId\": \"550e8400-e29b-41d4-a716-446655440000\", \"eventType\": \"EARN\", \"points\": 150, \"referenceId\": \"TXN-2024-001\", \"earnDate\": \"2024-01-15\", \"expiryDate\": \"2025-01-15\", \"createdAt\": \"2024-01-15T10:30:00\", \"agentId\": null }"))),
        @ApiResponse(responseCode = "400", description = "Invalid request payload or validation failed"),
        @ApiResponse(responseCode = "404", description = "Member not found"),
        @ApiResponse(responseCode = "409", description = "Duplicate earn event detected for same transaction reference"),
        @ApiResponse(responseCode = "429", description = "Earn cap exceeded for the member"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<PointsLedger> issueEarnEvent(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Earn event payload", content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = EarnRequestDto.class),
                examples = @ExampleObject(value = "{ \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"amount\": 1500.00, \"transactionId\": \"TXN-2024-001\", \"category\": \"PURCHASE\" }")))
            @Valid @RequestBody EarnRequestDto dto) {
        return new ResponseEntity<>(pointsService.issueEarnEvent(dto), HttpStatus.CREATED);
    }
}
