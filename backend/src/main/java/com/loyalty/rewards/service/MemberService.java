package com.loyalty.rewards.service;

import com.loyalty.rewards.dto.MemberEnrolDto;
import com.loyalty.rewards.dto.MemberUpdateDto;
import com.loyalty.rewards.entity.Member;
import com.loyalty.rewards.entity.Programme;
import com.loyalty.rewards.entity.Tier;
import com.loyalty.rewards.exception.ResourceNotFoundException;
import com.loyalty.rewards.repository.MemberBadgeRepository;
import com.loyalty.rewards.repository.MemberChallengeRepository;
import com.loyalty.rewards.repository.MemberRepository;
import com.loyalty.rewards.repository.PointsLedgerRepository;
import com.loyalty.rewards.repository.ProgrammeRepository;
import com.loyalty.rewards.repository.RedemptionRepository;
import com.loyalty.rewards.repository.TierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.UUID;
import java.util.concurrent.ThreadLocalRandom;

@Service
@RequiredArgsConstructor
public class MemberService {

    private final MemberRepository memberRepository;
    private final ProgrammeRepository programmeRepository;
    private final TierRepository tierRepository;
    private final PointsLedgerRepository pointsLedgerRepository;
    private final MemberBadgeRepository memberBadgeRepository;
    private final MemberChallengeRepository memberChallengeRepository;
    private final RedemptionRepository redemptionRepository;
    private final TierService tierService;

    private String generateCustomerId() {
        for (int i = 0; i < 8; i++) {
            int num = ThreadLocalRandom.current().nextInt(100000, 1000000);
            String candidate = "CUST-" + num;
            if (memberRepository.findByCustomerId(candidate).isEmpty()) {
                return candidate;
            }
        }
        return "CUST-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase();
    }

    @Transactional
    public Member enrolMember(MemberEnrolDto dto) {
        if (dto.getProgrammeId() != null) {
            Programme programme = programmeRepository.findById(dto.getProgrammeId())
                    .orElseThrow(() -> new ResourceNotFoundException("Programme not found with ID: " + dto.getProgrammeId()));
            Optional<Member> existing = memberRepository.findByProgrammeIdAndPhone(programme.getProgrammeId(), dto.getPhone());
            if (existing.isPresent()) {
                return existing.get();
            }
        } else {
            Optional<Member> existingByPhone = memberRepository.findByPhone(dto.getPhone());
            if (existingByPhone.isPresent()) {
                return existingByPhone.get();
            }
        }

        String customerId = (dto.getCustomerId() != null && !dto.getCustomerId().isBlank())
                ? dto.getCustomerId()
                : generateCustomerId();
        if (memberRepository.findByCustomerId(customerId).isPresent()) {
            throw new IllegalArgumentException("Customer ID already exists: " + customerId);
        }

        Member member = Member.builder()
                .customerId(customerId)
                .programmeId(dto.getProgrammeId())
                .phone(dto.getPhone())
                .email(dto.getEmail())
                .name(dto.getName())
                .currentBalance(0)
                .build();
        // Auto-assign Bronze (or matching entry tier) based on starting balance
        tierService.autoAssignTier(member);

        return memberRepository.save(member);
    }

    public Member getMemberById(UUID memberId) {
        return memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + memberId));
    }

    public List<Member> getAllMembers() {
        return memberRepository.findAll();
    }

    @Transactional
    public Member updateMember(UUID memberId, MemberUpdateDto dto) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with ID: " + memberId));
        if (dto.getName() != null) member.setName(dto.getName());
        if (dto.getEmail() != null) member.setEmail(dto.getEmail());
        return memberRepository.save(member);
    }

    @Transactional
    public void deleteMember(UUID memberId) {
        if (!memberRepository.existsById(memberId)) {
            throw new ResourceNotFoundException("Member not found with ID: " + memberId);
        }
        pointsLedgerRepository.deleteAll(pointsLedgerRepository.findByMemberIdOrderByCreatedAtDesc(memberId));
        memberBadgeRepository.deleteAll(memberBadgeRepository.findByMemberId(memberId));
        memberChallengeRepository.deleteAll(memberChallengeRepository.findByMemberId(memberId));
        redemptionRepository.deleteAll(redemptionRepository.findByMemberIdOrderByRedeemedAtDesc(memberId));
        memberRepository.deleteById(memberId);
    }
}
