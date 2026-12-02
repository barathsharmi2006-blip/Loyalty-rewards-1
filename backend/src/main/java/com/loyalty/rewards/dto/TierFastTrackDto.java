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
@Schema(name = "TierFastTrackDto", description = "Payload for admin tier override or fast-track operation. tierId is mandatory.")
public class TierFastTrackDto {

    @NotNull(message = "Tier ID is required")
    @Schema(description = "UUID of the target tier to assign to the member", example = "660e8400-e29b-41d4-a716-446655440000", type = "string", format = "uuid")
    private UUID tierId;

    @Schema(description = "Optional reason explaining the tier override", example = "VIP customer courtesy upgrade", type = "string")
    private String reason;
}
