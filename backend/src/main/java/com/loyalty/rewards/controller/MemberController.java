package com.loyalty.rewards.controller;

import com.loyalty.rewards.dto.ManualAdjustmentDto;
import com.loyalty.rewards.dto.MemberEnrolDto;
import com.loyalty.rewards.dto.MemberUpdateDto;
import com.loyalty.rewards.entity.Member;
import com.loyalty.rewards.entity.PointsLedger;
import com.loyalty.rewards.service.MemberService;
import com.loyalty.rewards.service.PointsService;
import io.swagger.v3.oas.annotations.Hidden;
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
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/members")
@RequiredArgsConstructor
@Tag(name = "Member & Earn APIs", description = "Endpoints for member enrolment, balance queries, ledger history, and manual adjustments")
public class MemberController {

    private final MemberService memberService;
    private final PointsService pointsService;

    @PostMapping
    @Operation(summary = "Enrol member", description = "Enrols a new member. Phone and Customer ID are mandatory; Programme is optional.")
    @ApiResponses(value = {
        @ApiResponse(responseCode = "201", description = "Member enrolled successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = Member.class),
                examples = @ExampleObject(value = "{ \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"customerId\": \"CUST-100245\", \"programmeId\": null, \"phone\": \"+919876543210\", \"email\": \"john.doe@example.com\", \"name\": \"John Doe\", \"tierId\": null, \"currentBalance\": 0, \"enrolledAt\": \"2024-01-15T10:30:00\", \"lastEarnAt\": null }"))),
        @ApiResponse(responseCode = "400", description = "Invalid request payload or validation failed"),
        @ApiResponse(responseCode = "404", description = "Programme not found"),
        @ApiResponse(responseCode = "409", description = "Member with same phone or customer ID already exists"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Member> enrolMember(
            @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Member enrolment details", content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = MemberEnrolDto.class),
                examples = @ExampleObject(value = "{ \"phone\": \"+919876543210\", \"customerId\": \"CUST-100245\", \"email\": \"john.doe@example.com\", \"name\": \"John Doe\" }")))
            @Valid @RequestBody MemberEnrolDto dto) {
        return new ResponseEntity<>(memberService.enrolMember(dto), HttpStatus.CREATED);
    }

    @GetMapping
    @Hidden
    public ResponseEntity<List<Member>> getAllMembers() {
        return ResponseEntity.ok(memberService.getAllMembers());
    }
    @GetMapping("/{id}")
    @Hidden
    public ResponseEntity<Member> getMemberById(@PathVariable("id") UUID memberId) {
        return ResponseEntity.ok(memberService.getMemberById(memberId));
    }

    @GetMapping("/{id}/balance")
    @Operation(summary = "Get points balance", description = "Query real-time points balance for a member")
    @Parameter(name = "id", in = ParameterIn.PATH, description = "UUID of the member whose balance is being queried", required = true, schema = @Schema(type = "string", format = "uuid"))
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Balance retrieved successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(type = "object"),
                examples = @ExampleObject(value = "{ \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"currentBalance\": 12500 }"))),
        @ApiResponse(responseCode = "400", description = "Invalid member ID format"),
        @ApiResponse(responseCode = "404", description = "Member not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<Map<String, Object>> getMemberBalance(@PathVariable("id") UUID memberId) {
        Integer balance = pointsService.getMemberBalance(memberId);
        return ResponseEntity.ok(Map.of("memberId", memberId, "currentBalance", balance));
    }

    @GetMapping("/{id}/ledger")
    @Operation(summary = "Earn/redeem history", description = "Get full chronological earn/redeem ledger history for a member")
    @Parameter(name = "id", in = ParameterIn.PATH, description = "UUID of the member whose ledger is being fetched", required = true, schema = @Schema(type = "string", format = "uuid"))
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Ledger history retrieved successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = PointsLedger.class))),
        @ApiResponse(responseCode = "400", description = "Invalid member ID format"),
        @ApiResponse(responseCode = "404", description = "Member not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<List<PointsLedger>> getMemberLedger(@PathVariable("id") UUID memberId) {
        return ResponseEntity.ok(pointsService.getMemberLedgerHistory(memberId));
    }

    @PatchMapping("/{id}")
    @Hidden
    public ResponseEntity<Member> updateMember(@PathVariable("id") UUID memberId,
                                               @RequestBody MemberUpdateDto dto) {
        return ResponseEntity.ok(memberService.updateMember(memberId, dto));
    }

    @DeleteMapping("/{id}")
    @Hidden
    public ResponseEntity<Void> deleteMember(@PathVariable("id") UUID memberId) {
        memberService.deleteMember(memberId);
        return ResponseEntity.noContent().build();
    }

    @PutMapping("/{id}/adjust")
    @Operation(summary = "Manual adjustment", description = "Customer support manually credits or debits points with mandatory reason code")
    @Parameter(name = "id", in = ParameterIn.PATH, description = "UUID of the member to adjust points for", required = true, schema = @Schema(type = "string", format = "uuid"))
    @ApiResponses(value = {
        @ApiResponse(responseCode = "200", description = "Adjustment applied successfully",
            content = @Content(mediaType = "application/json",
                schema = @Schema(implementation = PointsLedger.class),
                examples = @ExampleObject(value = "{ \"ledgerId\": \"770e8400-e29b-41d4-a716-446655440000\", \"memberId\": \"550e8400-e29b-41d4-a716-446655440000\", \"programmeId\": \"550e8400-e29b-41d4-a716-446655440000\", \"eventType\": \"ADJUSTMENT\", \"points\": 500, \"referenceId\": null, \"earnDate\": \"2024-01-15\", \"expiryDate\": null, \"createdAt\": \"2024-01-15T10:30:00\", \"agentId\": \"550e8400-e29b-41d4-a716-446655440000\" }"))),
        @ApiResponse(responseCode = "400", description = "Invalid request or validation failed"),
        @ApiResponse(responseCode = "404", description = "Member not found"),
        @ApiResponse(responseCode = "500", description = "Internal server error")
    })
    public ResponseEntity<PointsLedger> manualAdjustment(@PathVariable("id") UUID memberId,
                                                         @io.swagger.v3.oas.annotations.parameters.RequestBody(description = "Manual adjustment details", content = @Content(mediaType = "application/json",
                                                             schema = @Schema(implementation = ManualAdjustmentDto.class),
                                                             examples = @ExampleObject(value = "{ \"points\": 500, \"reason\": \"Promotional bonus for festival season\", \"agentId\": \"550e8400-e29b-41d4-a716-446655440000\" }")))
                                                         @Valid @RequestBody ManualAdjustmentDto dto) {
        return ResponseEntity.ok(pointsService.manualAdjustment(memberId, dto));
    }
}
