package com.loyalty.rewards.service;

import com.loyalty.rewards.dto.ProgrammeCreateDto;
import com.loyalty.rewards.entity.Programme;
import com.loyalty.rewards.enums.ProgrammeStatus;
import com.loyalty.rewards.exception.ResourceNotFoundException;
import com.loyalty.rewards.repository.ProgrammeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class ProgrammeService {

    private final ProgrammeRepository programmeRepository;

    @Transactional
    public Programme createProgramme(ProgrammeCreateDto dto) {
        Programme programme = Programme.builder()
                .tenantId(dto.getTenantId())
                .name(dto.getName())
                .earnRate(dto.getEarnRate())
                .redemptionRate(dto.getRedemptionRate())
                .expiryMonths(dto.getExpiryMonths())
                .status(dto.getStatus() != null ? dto.getStatus() : ProgrammeStatus.ACTIVE)
                .version(1)
                .build();
        return programmeRepository.save(programme);
    }

    public Programme getProgrammeById(UUID id) {
        return programmeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Programme not found with ID: " + id));
    }

    public List<Programme> getAllProgrammes() {
        return programmeRepository.findAll();
    }
}

