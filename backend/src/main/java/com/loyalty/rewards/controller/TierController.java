package com.loyalty.rewards.controller;

import com.loyalty.rewards.dto.TierFastTrackDto;
import com.loyalty.rewards.entity.Member;
import com.loyalty.rewards.entity.Tier;
import com.loyalty.rewards.service.TierService;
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
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1")
@RequiredArgsConstructor
@Tag(name = "Redemption & Tier APIs", description = "Endpoints for member tier and tier fast-track overrides")
public class TierController {

    private final TierService tierService;

    @GetMapping("/tiers/programme/{programmeId}")
    @Operation(summary = "List tiers for a programme", description = "Returns all tiers configured for the given programme, ordered by level ascending")
    public ResponseEntity<List<Tier>> getTiersByProgramme(@PathVariable("programmeId") UUID programmeId) {
        return ResponseEntity.ok(tierService.getTiersByProgramme(programmeId));
    }

    @GetMapping("/members/{id}/tier")
    @Operation(summary = "Tier and benefits", description = "Get current tier and unlocked benefits for member")
    @Parameter(name = "id", in = ParameterIn.PATH, description = "UUID of the member whose tier is being queried", required = true, schema = @Schema(type = "string", format = "uuid"))
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Tier details retrieved successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = Tier.class),
                examples = @ExampleObject(value = "{ \"tierId\": \"990e8400-e29b-41d4-a716-446655440000\", \"programmeId\": \"550e8400-e29b-41d4-a716-446655440000\", \"name\": \"Gold\", \"level\": 3, \"entryPoints\": 10000, \"benefits\": \"Free shipping, birthday bonus, priority support\", \"protectionMonths\": 12 }"))),
        @ApiResponse(responseCode = "400", description = "Invalid member ID format"),
        @ApiResponse(responseCode = "404", description = "Member or tier not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Tier> getMemberTier(@PathVariable("id") UUID memberId) {
        return ResponseEntity.ok(tierService.getMemberTier(memberId));
    }

    @PutMapping("/members/{id}/tier/fast-track")
    @Operation(summary = "Admin tier override", description = "Fast-track or manually override a member tier")
    @Parameter(name = "id", in = ParameterIn.PATH, description = "UUID of the member whose tier is being overridden", required = true, schema = @Schema(type = "string", format = "uuid"))
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Tier overridden successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = Member.class),
                examples = @ExampleObject(value = "{ \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"programmeId\": \"550e8400-e29b-41d4-a716-446655440000\", \"phone\": \"+919876543210\", \"email\": \"john.doe@example.com\", \"name\": \"John Doe\", \"tierId\": \"990e8400-e29b-41d4-a716-446655440000\", \"currentBalance\": 12500, \"enrolledAt\": \"2024-01-15T10:30:00\", \"lastEarnAt\": \"2024-06-01T08:00:00\" }"))),
        @ApiResponse(responseCode = "400", description = "Invalid request or validation failed"),
        @ApiResponse(responseCode = "403", description = "Tier not eligible for override"),
        @ApiResponse(responseCode = "404", description = "Member or tier not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Member> fastTrackTier(@PathVariable("id") UUID memberId,
                                                @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Tier fast-track payload", content = @Content(mediaType = "application/json",
                                                    schema = @Schema(implementation = TierFastTrackDto.class),
                                                    examples = @ExampleObject(value = "{ \"tierId\": \"990e8400-e29b-41d4-a716-446655440000\", \"reason\": \"VIP customer courtesy upgrade\" }")))
                                                @Valid @RequestBody TierFastTrackDto dto) {
        return ResponseEntity.ok(tierService.fastTrackTier(memberId, dto));
    }
}
