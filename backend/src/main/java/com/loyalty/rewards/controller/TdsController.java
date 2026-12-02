package com.loyalty.rewards.controller;

import com.loyalty.rewards.entity.TdsRecord;
import com.loyalty.rewards.service.TdsService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.enums.ParameterIn;
import io.swagger.v3.oas.annotations.media.Content;
import io.swagger.v3.oas.annotations.media.ExampleObject;
import io.swagger.v3.oas.annotations.media.Schema;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/tds")
@RequiredArgsConstructor
@Tag(name = "Analytics & Coalition APIs", description = "Endpoints for TDS records and tax compliance")
public class TdsController {

    private final TdsService tdsService;

    @GetMapping("/{memberId}")
    @Operation(summary = "TDS records", description = "Get TDS deduction records for a specific member")
    @Parameter(name = "memberId", in = ParameterIn.PATH, description = "UUID of the member whose TDS records are being fetched", required = true, schema = @Schema(type = "string", format = "uuid"))
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "TDS records retrieved successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = TdsRecord.class),
                examples = @ExampleObject(value = "[{ \"tdsId\": \"bb0e8400-e29b-41d4-a716-446655440000\", \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"programmeId\": \"550e8400-e29b-41d4-a716-446655440000\", \"financialYear\": \"2024-25\", \"cumulativeValue\": 25000.00, \"tdsDeducted\": 7500.00, \"form16aUrl\": \"https://cdn.loyalty.example.com/form16a/550e8400-2024-25.pdf\", \"generatedAt\": \"2024-03-31\" }]"))),
        @ApiResponse(responseCode = "400", description = "Invalid member ID format"),
        @ApiResponse(responseCode = "404", description = "Member not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<List<TdsRecord>> getTdsRecords(@PathVariable UUID memberId) {
        return ResponseEntity.ok(tdsService.getTdsRecordsForMember(memberId));
    }
}
