package com.loyalty.rewards.service;

import com.loyalty.rewards.dto.EarnRequestDto;
import com.loyalty.rewards.dto.ManualAdjustmentDto;
import com.loyalty.rewards.entity.Member;
import com.loyalty.rewards.entity.PointsLedger;
import com.loyalty.rewards.entity.Programme;
import com.loyalty.rewards.enums.EventType;
import com.loyalty.rewards.exception.DuplicateEarnEventException;
import com.loyalty.rewards.exception.EarnCapExceededException;
import com.loyalty.rewards.exception.ResourceNotFoundException;
import com.loyalty.rewards.repository.MemberRepository;
import com.loyalty.rewards.repository.PointsLedgerRepository;
import com.loyalty.rewards.repository.ProgrammeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class PointsService {

    private final MemberRepository memberRepository;
    private final ProgrammeRepository programmeRepository;
    private final PointsLedgerRepository pointsLedgerRepository;
    private final TierService tierService;

    private static final int DAILY_EARN_CAP = 5000;

    @Transactional
    public PointsLedger issueEarnEvent(EarnRequestDto dto) {
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + dto.getMemberId()));

        Programme programme = programmeRepository.findById(member.getProgrammeId())
                .orElseThrow(() -> new ResourceNotFoundException("Programme not found: " + member.getProgrammeId()));

        // Duplicate transaction validation (same member + referenceId within 24h)
        Optional<PointsLedger> duplicateCheck = pointsLedgerRepository
                .findByMemberIdAndReferenceId(member.getMemberId(), dto.getTransactionId());
        if (duplicateCheck.isPresent()) {
            throw new DuplicateEarnEventException("Duplicate transaction earn event detected for transaction: " + dto.getTransactionId());
        }

        // Calculate points earned based on programme earn rate
        int earnedPoints = dto.getAmount().multiply(programme.getEarnRate()).intValue();
        if (earnedPoints <= 0) {
            earnedPoints = 1; // minimum 1 point for valid transactions
        }

        // Earn cap validation (max 5,000 pts / day)
        LocalDateTime twentyFourHoursAgo = LocalDateTime.now().minusDays(1);
        List<PointsLedger> recentEarns = pointsLedgerRepository.findByMemberIdAndCreatedAtAfter(member.getMemberId(), twentyFourHoursAgo);
        int recentPoints = recentEarns.stream()
                .filter(l -> l.getEventType() == EventType.EARN)
                .mapToInt(PointsLedger::getPoints)
                .sum();

        if (recentPoints + earnedPoints > DAILY_EARN_CAP) {
            throw new EarnCapExceededException("Daily earn cap of " + DAILY_EARN_CAP + " points exceeded for member.");
        }

        LocalDate earnDate = LocalDate.now();
        LocalDate expiryDate = earnDate.plusMonths(programme.getExpiryMonths());

        // Create immutable ledger entry
        PointsLedger ledger = PointsLedger.builder()
                .memberId(member.getMemberId())
                .programmeId(programme.getProgrammeId())
                .eventType(EventType.EARN)
                .points(earnedPoints)
                .referenceId(dto.getTransactionId())
                .earnDate(earnDate)
                .expiryDate(expiryDate)
                .build();

        PointsLedger savedLedger = pointsLedgerRepository.save(ledger);

        // Update real-time balance on Member entity in DB
        member.setCurrentBalance(member.getCurrentBalance() + earnedPoints);
        member.setLastEarnAt(LocalDateTime.now());
        // Auto-assign tier based on new balance
        tierService.autoAssignTier(member);
        memberRepository.save(member);

        return savedLedger;
    }

    @Transactional
    public PointsLedger manualAdjustment(UUID memberId, ManualAdjustmentDto dto) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + memberId));

        PointsLedger ledger = PointsLedger.builder()
                .memberId(member.getMemberId())
                .programmeId(member.getProgrammeId())
                .eventType(dto.getPoints() >= 0 ? EventType.ADJUST : EventType.MANUAL)
                .points(dto.getPoints())
                .referenceId(dto.getReferenceId() != null && !dto.getReferenceId().isBlank()
                        ? dto.getReferenceId()
                        : "MANUAL_" + UUID.randomUUID().toString().substring(0, 8))
                .agentId(dto.getAgentId())
                .earnDate(LocalDate.now())
                .build();

        PointsLedger savedLedger = pointsLedgerRepository.save(ledger);

        // Update real-time member balance in DB
        int newBalance = Math.max(0, member.getCurrentBalance() + dto.getPoints());
        member.setCurrentBalance(newBalance);
        // Auto-assign tier based on new balance
        tierService.autoAssignTier(member);
        memberRepository.save(member);

        return savedLedger;
    }

    public Integer getMemberBalance(UUID memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + memberId));
        return member.getCurrentBalance();
    }

    public List<PointsLedger> getMemberLedgerHistory(UUID memberId) {
        return pointsLedgerRepository.findByMemberIdOrderByCreatedAtDesc(memberId);
    }
}
