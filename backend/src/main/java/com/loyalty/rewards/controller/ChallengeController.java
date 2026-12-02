package com.loyalty.rewards.controller;

import com.loyalty.rewards.entity.Challenge;
import com.loyalty.rewards.service.ChallengeService;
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

import java.util.List;

@RestController
@RequestMapping("/api/v1/challenges")
@RequiredArgsConstructor
@Tag(name = "Redemption & Tier APIs", description = "Endpoints for active gamification challenges")
public class ChallengeController {

    private final ChallengeService challengeService;

    @GetMapping
    @Operation(summary = "Active challenges", description = "Browse active gamification challenges for members")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Active challenges retrieved successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = Challenge.class),
                examples = @ExampleObject(value = "[{ \"challengeId\": \"aa0e8400-e29b-41d4-a716-446655440000\", \"programmeId\": \"550e8400-e29b-41d4-a716-446655440000\", \"name\": \"Double Points Weekend\", \"type\": \"SPEND_BASED\", \"criteria\": \"Spend INR 2000 in a single transaction\", \"bonusPoints\": 500, \"startAt\": \"2024-01-20T00:00:00\", \"endAt\": \"2024-01-21T23:59:59\", \"status\": \"ACTIVE\" }]"))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<List<Challenge>> getActiveChallenges() {
        return ResponseEntity.ok(challengeService.getActiveChallenges());
    }
}
