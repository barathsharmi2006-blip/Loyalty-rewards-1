package com.loyalty.rewards.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.math.BigDecimal;
import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(name = "CoalitionEarnDto", description = "Payload for partner coalition earn event. partnerId, memberId and partnerPoints are mandatory.")
public class CoalitionEarnDto {

    @NotNull(message = "Partner ID is required")
    @Schema(description = "UUID of the coalition partner sending the earn event", example = "660e8400-e29b-41d4-a716-446655440000", type = "string", format = "uuid")
    private UUID partnerId;

    @NotNull(message = "Member ID is required")
    @Schema(description = "UUID of the member to credit points to", example = "550e8400-e29b-41d4-a716-446655440000", type = "string", format = "uuid")
    private UUID memberId;

    @NotNull(message = "Partner points amount is required")
    @Positive(message = "Partner points must be positive")
    @Schema(description = "Points amount from the partner side to be converted and credited", example = "200.50", type = "number", format = "decimal")
    private BigDecimal partnerPoints;

    @Schema(description = "Optional partner transaction reference ID", example = "COAL-TXN-001", type = "string")
    private String transactionId;
}
