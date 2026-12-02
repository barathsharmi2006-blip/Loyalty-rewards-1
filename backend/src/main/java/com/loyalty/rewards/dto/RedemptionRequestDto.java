package com.loyalty.rewards.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(name = "RedemptionRequestDto", description = "Payload for redeeming points against a catalogue reward item. Both memberId and rewardId are mandatory.")
public class RedemptionRequestDto {

    @NotNull(message = "Member ID is required")
    @Schema(description = "UUID of the member redeeming the reward", example = "550e8400-e29b-41d4-a716-446655440000", type = "string", format = "uuid")
    private UUID memberId;

    @NotNull(message = "Reward ID is required")
    @Schema(description = "UUID of the catalogue reward item to redeem", example = "660e8400-e29b-41d4-a716-446655440000", type = "string", format = "uuid")
    private UUID rewardId;
}
