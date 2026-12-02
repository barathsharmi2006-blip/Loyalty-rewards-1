package com.loyalty.rewards.repository;

import com.loyalty.rewards.entity.Redemption;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface RedemptionRepository extends JpaRepository<Redemption, UUID> {
    List<Redemption> findByMemberIdOrderByRedeemedAtDesc(UUID memberId);
}
