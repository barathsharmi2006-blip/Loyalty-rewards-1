package com.loyalty.rewards.controller;

import com.loyalty.rewards.dto.RedemptionRequestDto;
import com.loyalty.rewards.entity.Redemption;
import com.loyalty.rewards.service.RedemptionService;
import io.swagger.v3.oas.annotations.Hidden;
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

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/redemptions")
@RequiredArgsConstructor
@Tag(name = "Redemption & Tier APIs", description = "Endpoints for processing reward redemptions and viewing redemption history")
public class RedemptionController {

    private final RedemptionService redemptionService;

    @PostMapping
    @Operation(summary = "Redeem reward", description = "Redeems points for a catalogue item, performs tier validation, checks balance, calculates 30% TDS for redemptions > INR 5000 in FY, and updates DB balance")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Redemption processed successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = Redemption.class),
                examples = @ExampleObject(value = "{ \"redemptionId\": \"880e8400-e29b-41d4-a716-446655440000\", \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"rewardId\": \"660e8400-e29b-41d4-a716-446655440000\", \"pointsRedeemed\": 10000, \"redemptionValue\": 5000.00, \"tdsDeducted\": 1500.00, \"status\": \"COMPLETED\", \"fulfilmentRef\": \"FULF-001\", \"redeemedAt\": \"2024-01-15T10:30:00\" }"))),
        @ApiResponse(responseCode = "400", description = "Invalid request payload or insufficient balance"),
        @ApiResponse(responseCode = "403", description = "Member not eligible for this tier/reward"),
        @ApiResponse(responseCode = "404", description = "Member or reward not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Redemption> redeemReward(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Redemption request payload", content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = RedemptionRequestDto.class),
                examples = @ExampleObject(value = "{ \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"rewardId\": \"660e8400-e29b-41d4-a716-446655440000\" }")))
            @Valid @RequestBody RedemptionRequestDto dto) {
        return new ResponseEntity<>(redemptionService.redeemReward(dto), HttpStatus.CREATED);
    }

    @GetMapping("/member/{memberId}")
    @Hidden
    public ResponseEntity<List<Redemption>> getMemberRedemptions(@PathVariable UUID memberId) {
        return ResponseEntity.ok(redemptionService.getMemberRedemptionHistory(memberId));
    }
}
