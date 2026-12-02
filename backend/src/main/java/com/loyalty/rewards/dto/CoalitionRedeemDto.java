package com.loyalty.rewards.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(name = "CoalitionRedeemDto", description = "Payload for partner coalition redemption. partnerId, memberId and pointsToRedeem are mandatory.")
public class CoalitionRedeemDto {

    @NotNull(message = "Partner ID is required")
    @Schema(description = "UUID of the coalition partner processing the redemption", example = "660e8400-e29b-41d4-a716-446655440000", type = "string", format = "uuid")
    private UUID partnerId;

    @NotNull(message = "Member ID is required")
    @Schema(description = "UUID of the member redeeming points", example = "550e8400-e29b-41d4-a716-446655440000", type = "string", format = "uuid")
    private UUID memberId;

    @NotNull(message = "Programme points to redeem is required")
    @Positive(message = "Points to redeem must be positive")
    @Schema(description = "Number of programme points to redeem at the partner brand", example = "5000", type = "integer", minimum = "1")
    private Integer pointsToRedeem;
}
