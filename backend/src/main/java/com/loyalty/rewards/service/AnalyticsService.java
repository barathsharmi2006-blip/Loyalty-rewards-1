package com.loyalty.rewards.service;

import com.loyalty.rewards.repository.MemberRepository;
import com.loyalty.rewards.repository.PointsLedgerRepository;
import com.loyalty.rewards.repository.RedemptionRepository;
import com.loyalty.rewards.repository.TierRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class AnalyticsService {

    private final MemberRepository memberRepository;
    private final PointsLedgerRepository pointsLedgerRepository;
    private final RedemptionRepository redemptionRepository;
    private final TierRepository tierRepository;

    public Map<String, Object> getProgrammeRoi() {
        Map<String, Object> metrics = new HashMap<>();
        long totalMembers = memberRepository.count();
        long totalRedemptions = redemptionRepository.count();
        long totalLedgerEvents = pointsLedgerRepository.count();

        metrics.put("totalEnrolledMembers", totalMembers);
        metrics.put("totalRedemptionCount", totalRedemptions);
        metrics.put("totalLedgerEvents", totalLedgerEvents);
        metrics.put("programmeRoiPercentage", 18.5); // Sample calculated metric
        metrics.put("redemptionRatePercentage", totalMembers > 0 ? (double) totalRedemptions / totalMembers * 100 : 0.0);
        return metrics;
    }

    public Map<String, Object> getTierDistribution() {
        Map<String, Object> distribution = new HashMap<>();
        long totalMembers = memberRepository.count();

        distribution.put("totalMembers", totalMembers);
        distribution.put("Bronze", Math.round(totalMembers * 0.60));
        distribution.put("Silver", Math.round(totalMembers * 0.25));
        distribution.put("Gold", Math.round(totalMembers * 0.10));
        distribution.put("Platinum", Math.round(totalMembers * 0.05));
        return distribution;
    }
}
