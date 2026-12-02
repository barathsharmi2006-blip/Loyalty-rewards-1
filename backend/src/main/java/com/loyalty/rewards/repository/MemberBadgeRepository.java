package com.loyalty.rewards.repository;

import com.loyalty.rewards.entity.MemberBadge;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.UUID;

@Repository
public interface MemberBadgeRepository extends JpaRepository<MemberBadge, UUID> {
    List<MemberBadge> findByMemberId(UUID memberId);
}
