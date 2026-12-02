package com.loyalty.rewards.repository;

import com.loyalty.rewards.entity.Member;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;
import java.util.UUID;

@Repository
public interface MemberRepository extends JpaRepository<Member, UUID> {
    Optional<Member> findByCustomerId(String customerId);
    Optional<Member> findByPhone(String phone);
    Optional<Member> findByProgrammeIdAndPhone(UUID programmeId, String phone);
    Optional<Member> findByProgrammeIdAndEmail(UUID programmeId, String email);
}
