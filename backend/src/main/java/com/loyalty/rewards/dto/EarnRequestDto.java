package com.loyalty.rewards.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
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
@Schema(name = "EarnRequestDto", description = "Payload for issuing a points earn event from POS or transaction system. memberId, amount and transactionId are mandatory.")
public class EarnRequestDto {

    @NotNull(message = "Member ID is required")
    @Schema(description = "UUID of the member receiving the points", example = "550e8400-e29b-41d4-a716-446655440000", type = "string", format = "uuid")
    private UUID memberId;

    @NotNull(message = "Transaction amount is required")
    @Positive(message = "Amount must be positive")
    @Schema(description = "Transaction amount in INR used to calculate earned points", example = "1500.00", type = "number", format = "decimal")
    private BigDecimal amount;

    @NotBlank(message = "Transaction reference ID is required")
    @Schema(description = "Unique transaction reference ID from POS or billing system", example = "TXN-2024-001", type = "string")
    private String transactionId;

    @Schema(description = "Optional transaction category for targeted earn rules", example = "PURCHASE", type = "string")
    private String category;
}
