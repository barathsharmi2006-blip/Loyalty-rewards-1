package com.loyalty.rewards.service;

import com.loyalty.rewards.entity.TdsRecord;
import com.loyalty.rewards.repository.TdsRecordRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class TdsService {

    private final TdsRecordRepository tdsRecordRepository;

    public List<TdsRecord> getTdsRecordsForMember(UUID memberId) {
        return tdsRecordRepository.findByMemberId(memberId);
    }
}
