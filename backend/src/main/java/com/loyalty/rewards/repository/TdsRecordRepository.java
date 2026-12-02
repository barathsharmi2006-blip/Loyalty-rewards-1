package com.loyalty.rewards.repository;

import com.loyalty.rewards.entity.TdsRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface TdsRecordRepository extends JpaRepository<TdsRecord, UUID> {
    List<TdsRecord> findByMemberId(UUID memberId);
    Optional<TdsRecord> findByMemberIdAndFinancialYear(UUID memberId, String financialYear);
}
