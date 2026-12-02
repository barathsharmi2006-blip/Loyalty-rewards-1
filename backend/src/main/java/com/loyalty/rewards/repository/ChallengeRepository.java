package com.loyalty.rewards.repository;

import com.loyalty.rewards.entity.Challenge;
import com.loyalty.rewards.enums.ProgrammeStatus;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface ChallengeRepository extends JpaRepository<Challenge, UUID> {
    List<Challenge> findByStatus(ProgrammeStatus status);
    List<Challenge> findByProgrammeIdAndStatus(UUID programmeId, ProgrammeStatus status);
}
