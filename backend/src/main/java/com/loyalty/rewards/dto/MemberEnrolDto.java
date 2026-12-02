package com.loyalty.rewards.dto;

import io.swagger.v3.oas.annotations.media.Schema;
import jakarta.validation.constraints.NotBlank;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.UUID;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
@Schema(name = "MemberEnrolDto", description = "Payload for enrolling a new member. Phone and Customer ID are mandatory. Programme is optional.")
public class MemberEnrolDto {

    @NotBlank(message = "Phone number is required")
    @Schema(description = "Primary contact phone number of the member", example = "+919876543210", type = "string")
    private String phone;

    @Schema(description = "Customer ID assigned to the member. If blank, a unique CUST-XXXXXX ID will be auto-generated.", example = "CUST-100245", type = "string")
    private String customerId;

    @Schema(description = "Optional email address of the member", example = "john.doe@example.com", type = "string")
    private String email;

    @Schema(description = "Optional full name of the member", example = "John Doe", type = "string")
    private String name;

    @Schema(description = "Optional UUID of the loyalty programme to enrol the member into", example = "550e8400-e29b-41d4-a716-446655440000", type = "string", format = "uuid")
    private UUID programmeId;
}
