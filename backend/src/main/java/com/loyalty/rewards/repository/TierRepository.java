package com.loyalty.rewards.repository;

import com.loyalty.rewards.entity.Tier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TierRepository extends JpaRepository<Tier, UUID> {
    List<Tier> findByProgrammeIdOrderByLevelAsc(UUID programmeId);
    Optional<Tier> findByProgrammeIdAndLevel(UUID programmeId, Integer level);
}
