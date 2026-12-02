package com.loyalty.rewards.repository;

import com.loyalty.rewards.entity.RewardsCatalogue;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface RewardsCatalogueRepository extends JpaRepository<RewardsCatalogue, UUID> {
    List<RewardsCatalogue> findByProgrammeIdAndIsActiveTrue(UUID programmeId);
    List<RewardsCatalogue> findByIsActiveTrue();
}
