package com.loyalty.rewards.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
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
@Schema(name = "ManualAdjustmentDto", description = "Payload for manual points adjustment by customer support agent. Positive points credit, negative points debit.")
public class ManualAdjustmentDto {

    @NotNull(message = "Points value is required")
    @Schema(description = "Points value to adjust. Positive value credits points, negative value debits points.", example = "500", type = "integer")
    private Integer points;

    @NotBlank(message = "Reason for manual adjustment is required")
    @Schema(description = "Mandatory reason code or explanation for the adjustment", example = "Promotional bonus for festival season", type = "string")
    private String reason;

    @Schema(description = "Optional reference ID for the adjustment", example = "REF-2024-001", type = "string")
    private String referenceId;

    @Schema(description = "Optional UUID of the support agent performing the adjustment", example = "550e8400-e29b-41d4-a716-446655440000", type = "string", format = "uuid")
    private UUID agentId;
}
