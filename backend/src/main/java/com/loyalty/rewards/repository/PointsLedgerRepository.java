package com.loyalty.rewards.repository;

import com.loyalty.rewards.entity.PointsLedger;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface PointsLedgerRepository extends JpaRepository<PointsLedger, UUID> {
    List<PointsLedger> findByMemberIdOrderByCreatedAtDesc(UUID memberId);
    Optional<PointsLedger> findByMemberIdAndReferenceId(UUID memberId, String referenceId);
    List<PointsLedger> findByMemberIdAndCreatedAtAfter(UUID memberId, LocalDateTime after);
}
