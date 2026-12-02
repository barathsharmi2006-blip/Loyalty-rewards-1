package com.loyalty.rewards.dto;

import com.loyalty.rewards.enums.ProgrammeStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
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
public class ProgrammeCreateDto {

    @NotNull(message = "Tenant ID is required")
    private UUID tenantId;

    @NotBlank(message = "Programme name is required")
    private String name;

    @NotNull(message = "Earn rate is required")
    private BigDecimal earnRate;

    @NotNull(message = "Redemption rate is required")
    private BigDecimal redemptionRate;

    @NotNull(message = "Expiry months is required")
    private Integer expiryMonths;

    private ProgrammeStatus status;
}
