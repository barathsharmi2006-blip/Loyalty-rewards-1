package com.loyalty.rewards.service;

import com.loyalty.rewards.dto.CoalitionEarnDto;
import com.loyalty.rewards.dto.CoalitionRedeemDto;
import com.loyalty.rewards.entity.CoalitionPartner;
import com.loyalty.rewards.entity.Member;
import com.loyalty.rewards.entity.PointsLedger;
import com.loyalty.rewards.enums.EventType;
import com.loyalty.rewards.exception.InsufficientPointsException;
import com.loyalty.rewards.exception.ResourceNotFoundException;
import com.loyalty.rewards.repository.CoalitionPartnerRepository;
import com.loyalty.rewards.repository.MemberRepository;
import com.loyalty.rewards.repository.PointsLedgerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class CoalitionService {

    private final CoalitionPartnerRepository coalitionPartnerRepository;
    private final MemberRepository memberRepository;
    private final PointsLedgerRepository pointsLedgerRepository;

    @Transactional
    public PointsLedger processCoalitionEarn(CoalitionEarnDto dto) {
        CoalitionPartner partner = coalitionPartnerRepository.findById(dto.getPartnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Coalition partner not found: " + dto.getPartnerId()));

        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + dto.getMemberId()));

        int programmePoints = dto.getPartnerPoints().multiply(partner.getEarnExchangeRate()).intValue();
        if (programmePoints <= 0) programmePoints = 1;

        PointsLedger ledger = PointsLedger.builder()
                .memberId(member.getMemberId())
                .programmeId(member.getProgrammeId())
                .eventType(EventType.EARN)
                .points(programmePoints)
                .referenceId("COALITION_" + partner.getPartnerName() + "_" + (dto.getTransactionId() != null ? dto.getTransactionId() : UUID.randomUUID().toString().substring(0, 8)))
                .earnDate(LocalDate.now())
                .build();

        pointsLedgerRepository.save(ledger);

        member.setCurrentBalance(member.getCurrentBalance() + programmePoints);
        memberRepository.save(member);

        return ledger;
    }

    @Transactional
    public PointsLedger processCoalitionRedeem(CoalitionRedeemDto dto) {
        CoalitionPartner partner = coalitionPartnerRepository.findById(dto.getPartnerId())
                .orElseThrow(() -> new ResourceNotFoundException("Coalition partner not found: " + dto.getPartnerId()));

        Member member = memberRepository.findById(dto.getMemberId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + dto.getMemberId()));

        if (member.getCurrentBalance() < dto.getPointsToRedeem()) {
            throw new InsufficientPointsException("Member balance (" + member.getCurrentBalance() + 
                    ") insufficient for coalition redemption of " + dto.getPointsToRedeem() + " points");
        }

        PointsLedger ledger = PointsLedger.builder()
                .memberId(member.getMemberId())
                .programmeId(member.getProgrammeId())
                .eventType(EventType.REDEEM)
                .points(-dto.getPointsToRedeem())
                .referenceId("COALITION_RED_" + partner.getPartnerName() + "_" + UUID.randomUUID().toString().substring(0, 8))
                .earnDate(LocalDate.now())
                .build();

        pointsLedgerRepository.save(ledger);

        member.setCurrentBalance(member.getCurrentBalance() - dto.getPointsToRedeem());
        memberRepository.save(member);

        return ledger;
    }
}
