package com.loyalty.rewards.service;

import com.loyalty.rewards.dto.TierFastTrackDto;
import com.loyalty.rewards.entity.Member;
import com.loyalty.rewards.entity.Tier;
import com.loyalty.rewards.exception.ResourceNotFoundException;
import com.loyalty.rewards.repository.MemberRepository;
import com.loyalty.rewards.repository.TierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Comparator;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TierService {

    private final TierRepository tierRepository;
    private final MemberRepository memberRepository;

    /**
     * Resolves and persists the correct tier for a member based on their
     * current points balance. Picks the highest-level tier whose
     * `entryPoints` threshold is met by the member's current balance.
     *
     * Returns the assigned Tier, or null if the member has no programme
     * or the programme has no tiers configured.
     */
    @Transactional
    public Tier autoAssignTier(Member member) {
        if (member == null || member.getProgrammeId() == null) {
            return null;
        }
        List<Tier> tiers = tierRepository.findByProgrammeIdOrderByLevelAsc(member.getProgrammeId());
        if (tiers.isEmpty()) {
            return null;
        }
        Tier resolved = resolveTier(member.getProgrammeId(), member.getCurrentBalance());
        if (resolved == null) {
            return null;
        }
        if (member.getTierId() == null || !member.getTierId().equals(resolved.getTierId())) {
            member.setTierId(resolved.getTierId());
        }
        return resolved;
    }

    public Tier resolveTier(UUID programmeId, int currentPoints) {
        List<Tier> tiers = tierRepository.findByProgrammeIdOrderByLevelAsc(programmeId);
        if (tiers.isEmpty()) {
            return null;
        }
        return tiers.stream()
                .filter(t -> currentPoints >= (t.getEntryPoints() == null ? 0 : t.getEntryPoints()))
                .max(Comparator.comparingInt(Tier::getLevel))
                .orElse(tiers.get(0));
    }

    public List<Tier> getTiersByProgramme(UUID programmeId) {
        return tierRepository.findByProgrammeIdOrderByLevelAsc(programmeId);
    }

    public Tier getNextTier(Member member) {
        if (member == null || member.getProgrammeId() == null) {
            return null;
        }
        List<Tier> tiers = tierRepository.findByProgrammeIdOrderByLevelAsc(member.getProgrammeId());
        Tier current = member.getTierId() == null
                ? null
                : tiers.stream().filter(t -> t.getTierId().equals(member.getTierId())).findFirst().orElse(null);
        int currentLevel = current == null ? 0 : current.getLevel();
        return tiers.stream()
                .filter(t -> t.getLevel() > currentLevel)
                .min(Comparator.comparingInt(Tier::getLevel))
                .orElse(null);
    }

    public Tier getMemberTier(UUID memberId) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + memberId));
        if (member.getTierId() == null) {
            throw new ResourceNotFoundException("Tier not assigned for member: " + memberId);
        }
        return tierRepository.findById(member.getTierId())
                .orElseThrow(() -> new ResourceNotFoundException("Tier not found: " + member.getTierId()));
    }

    @Transactional
    public Member fastTrackTier(UUID memberId, TierFastTrackDto dto) {
        Member member = memberRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found: " + memberId));
        Tier tier = tierRepository.findById(dto.getTierId())
                .orElseThrow(() -> new ResourceNotFoundException("Tier not found: " + dto.getTierId()));
        if (member.getProgrammeId() == null || !member.getProgrammeId().equals(tier.getProgrammeId())) {
            throw new IllegalArgumentException("Tier does not belong to the member's programme");
        }
        member.setTierId(tier.getTierId());
        return memberRepository.save(member);
    }
}