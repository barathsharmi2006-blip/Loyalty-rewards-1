package com.loyalty.rewards.controller;

import com.loyalty.rewards.dto.ProgrammeCreateDto;
import com.loyalty.rewards.entity.Programme;
import com.loyalty.rewards.service.ProgrammeService;
import io.swagger.v3.oas.annotations.Hidden;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/programmes")
@RequiredArgsConstructor
@Tag(name = "Programme Management", description = "Endpoints for configuring and managing loyalty programmes")
public class ProgrammeController {

    private final ProgrammeService programmeService;

    @PostMapping
    @Hidden
    @Operation(summary = "Create/Configure a new loyalty programme")
    public ResponseEntity<Programme> createProgramme(@Valid @RequestBody ProgrammeCreateDto dto) {
        return new ResponseEntity<>(programmeService.createProgramme(dto), HttpStatus.CREATED);
    }

    @GetMapping("/{id}")
    @Hidden
    @Operation(summary = "Get programme details by ID")
    public ResponseEntity<Programme> getProgrammeById(@PathVariable UUID id) {
        return ResponseEntity.ok(programmeService.getProgrammeById(id));
    }

    @GetMapping
    @Hidden
    @Operation(summary = "Get all configured programmes")
    public ResponseEntity<List<Programme>> getAllProgrammes() {
        return ResponseEntity.ok(programmeService.getAllProgrammes());
    }
}
