package com.loyalty.rewards.service;

import com.loyalty.rewards.dto.RedemptionRequestDto;
import com.loyalty.rewards.entity.*;
import com.loyalty.rewards.enums.EventType;
import com.loyalty.rewards.enums.RedemptionStatus;
import com.loyalty.rewards.exception.*;
import com.loyalty.rewards.repository.*;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RedemptionService {

    private final MemberRepository memberRepository;
    private final RewardsCatalogueRepository rewardsCatalogueRepository;
    private final RedemptionRepository redemptionRepository;
    private final PointsLedgerRepository pointsLedgerRepository;
    private final TierRepository tierRepository;
    private final ProgrammeRepository programmeRepository;
    private final TdsRecordRepository tdsRecordRepository;
    private final TierService tierService;

    @Transactional
    public Redemption redeemReward(RedemptionRequestDto dto) {
        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + dto.getMemberId()));

        RewardsCatalogue reward = rewardsCatalogueRepository.findById(dto.getRewardId())
                .orElseThrow(() -> new ResourceNotFoundException("Reward item not found: " + dto.getRewardId()));

        if (!reward.getIsActive()) {
            throw new IllegalArgumentException("Reward item is inactive");
        }

        // Check stock
        if (reward.getStock() != null && reward.getStock() <= 0) {
            throw new IllegalArgumentException("Reward item is out of stock");
        }

        // Check Tier Eligibility
        if (member.getTierId() != null) {
            Optional<Tier> memberTierOpt = tierRepository.findById(member.getTierId());
            if (memberTierOpt.isPresent() && memberTierOpt.get().getLevel() < reward.getMinTierLevel()) {
                throw new TierNotEligibleException("Member tier level " + memberTierOpt.get().getLevel() + 
                        " is lower than minimum tier required " + reward.getMinTierLevel());
            }
        }

        // Check Balance
        if (member.getCurrentBalance() < reward.getPointsCost()) {
            throw new InsufficientPointsException("Member balance (" + member.getCurrentBalance() + 
                    " pts) is insufficient for reward cost (" + reward.getPointsCost() + " pts)");
        }

        Programme programme = programmeRepository.findById(member.getProgrammeId())
                .orElseThrow(() -> new ResourceNotFoundException("Programme not found: " + member.getProgrammeId()));

        // Calculate redemption value
        BigDecimal redemptionValue = BigDecimal.valueOf(reward.getPointsCost())
                .multiply(programme.getRedemptionRate());

        // TDS Logic: Section 56(2)(x) - cumulative value > INR 5,000 in FY requires PAN and 30% TDS deduction
        String financialYear = getFinancialYear(LocalDate.now());
        List<TdsRecord> memberTdsRecords = tdsRecordRepository.findByMemberId(member.getMemberId());
        BigDecimal previousCumulative = memberTdsRecords.stream()
                .map(TdsRecord::getCumulativeValue)
                .reduce(BigDecimal.ZERO, BigDecimal::add);

        BigDecimal newCumulative = previousCumulative.add(redemptionValue);
        BigDecimal tdsDeducted = BigDecimal.ZERO;

        if (newCumulative.compareTo(BigDecimal.valueOf(5000)) > 0) {
            // Apply 30% TDS on taxable portion above 5,000 threshold
            BigDecimal taxableAmount = newCumulative.subtract(BigDecimal.valueOf(5000));
            tdsDeducted = taxableAmount.multiply(BigDecimal.valueOf(0.30));

            // Save/Update TDS Record
            TdsRecord tdsRecord = tdsRecordRepository.findByMemberIdAndFinancialYear(member.getMemberId(), financialYear)
                    .orElseGet(() -> TdsRecord.builder()
                            .memberId(member.getMemberId())
                            .programmeId(member.getProgrammeId())
                            .financialYear(financialYear)
                            .cumulativeValue(BigDecimal.ZERO)
                            .tdsDeducted(BigDecimal.ZERO)
                            .build());

            tdsRecord.setCumulativeValue(newCumulative);
            tdsRecord.setTdsDeducted(tdsRecord.getTdsDeducted().add(tdsDeducted));
            tdsRecordRepository.save(tdsRecord);
        }

        // Deduct points from Member balance in DB
        member.setCurrentBalance(Math.max(0, member.getCurrentBalance() - reward.getPointsCost()));
        // Re-evaluate tier after points change
        tierService.autoAssignTier(member);
        memberRepository.save(member);

        // Reduce reward stock if finite
        if (reward.getStock() != null) {
            reward.setStock(reward.getStock() - 1);
            rewardsCatalogueRepository.save(reward);
        }

        // Create immutable negative ledger entry
        PointsLedger ledger = PointsLedger.builder()
                .memberId(member.getMemberId())
                .programmeId(member.getProgrammeId())
                .eventType(EventType.REDEEM)
                .points(-reward.getPointsCost())
                .referenceId("RED_" + UUID.randomUUID().toString().substring(0, 8))
                .earnDate(LocalDate.now())
                .build();
        pointsLedgerRepository.save(ledger);

        // Save Redemption record
        Redemption redemption = Redemption.builder()
                .memberId(member.getMemberId())
                .rewardId(reward.getRewardId())
                .pointsRedeemed(reward.getPointsCost())
                .redemptionValue(redemptionValue)
                .tdsDeducted(tdsDeducted)
                .status(RedemptionStatus.FULFILLED)
                .fulfilmentRef("VOUCHER-" + UUID.randomUUID().toString().substring(0, 8).toUpperCase())
                .build();

        return redemptionRepository.save(redemption);
    }

    public List<Redemption> getMemberRedemptionHistory(UUID memberId) {
        return redemptionRepository.findByMemberIdOrderByRedeemedAtDesc(memberId);
    }

    private String getFinancialYear(LocalDate date) {
        int year = date.getYear();
        if (date.getMonthValue() < 4) {
            return (year - 1) + "-" + String.valueOf(year).substring(2);
        } else {
            return year + "-" + String.valueOf(year + 1).substring(2);
        }
    }
}
