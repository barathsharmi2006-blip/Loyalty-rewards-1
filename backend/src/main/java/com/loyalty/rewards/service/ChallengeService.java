package com.loyalty.rewards.service;

import com.loyalty.rewards.entity.Challenge;
import com.loyalty.rewards.enums.ProgrammeStatus;
import com.loyalty.rewards.repository.ChallengeRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ChallengeService {

    private final ChallengeRepository challengeRepository;

    public List<Challenge> getActiveChallenges() {
        return challengeRepository.findByStatus(ProgrammeStatus.ACTIVE);
    }
}
