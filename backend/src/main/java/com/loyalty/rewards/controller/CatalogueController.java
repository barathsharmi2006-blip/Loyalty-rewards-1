package com.loyalty.rewards.controller;

import com.loyalty.rewards.entity.RewardsCatalogue;
import com.loyalty.rewards.repository.RewardsCatalogueRepository;
import io.swagger.v3.oas.annotations.Hidden;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/catalogue")
@RequiredArgsConstructor
@Tag(name = "Redemption & Tier APIs", description = "Endpoints for browsing digital rewards catalogue")
public class CatalogueController {

    private final RewardsCatalogueRepository rewardsCatalogueRepository;

    @GetMapping
    @Operation(summary = "Browse rewards catalogue", description = "Browse active digital rewards catalogue items")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Active catalogue items retrieved successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = RewardsCatalogue.class),
                examples = @ExampleObject(value = "[{ \"rewardId\": \"660e8400-e29b-41d4-a716-446655440000\", \"programmeId\": \"550e8400-e29b-41d4-a716-446655440000\", \"name\": \"Amazon Voucher INR 500\", \"category\": \"VOUCHER\", \"pointsCost\": 5000, \"minTierLevel\": 1, \"stock\": 100, \"isActive\": true }]"))),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<List<RewardsCatalogue>> browseCatalogue() {
        return ResponseEntity.ok(rewardsCatalogueRepository.findByIsActiveTrue());
    }

    @PostMapping
    @Hidden
    public ResponseEntity<RewardsCatalogue> addRewardItem(@RequestBody RewardsCatalogue rewardItem) {
        return new ResponseEntity<>(rewardsCatalogueRepository.save(rewardItem), HttpStatus.CREATED);
    }
}
