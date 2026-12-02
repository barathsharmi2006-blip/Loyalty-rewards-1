package com.loyalty.rewards.repository;

import com.loyalty.rewards.entity.MemberChallenge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Repository
public interface MemberChallengeRepository extends JpaRepository<MemberChallenge, UUID> {
    List<MemberChallenge> findByMemberId(UUID memberId);
    Optional<MemberChallenge> findByMemberIdAndChallengeId(UUID memberId, UUID challengeId);
}
