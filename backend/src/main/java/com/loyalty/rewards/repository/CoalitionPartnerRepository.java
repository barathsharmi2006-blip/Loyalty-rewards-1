package com.loyalty.rewards.repository;

import com.loyalty.rewards.entity.CoalitionPartner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface CoalitionPartnerRepository extends JpaRepository<CoalitionPartner, UUID> {
    List<CoalitionPartner> findByProgrammeIdAndIsActiveTrue(UUID programmeId);
}
