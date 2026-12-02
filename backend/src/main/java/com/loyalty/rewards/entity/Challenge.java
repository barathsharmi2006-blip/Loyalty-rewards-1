package com.loyalty.rewards.entity;

import com.loyalty.rewards.enums.ChallengeType;
import com.loyalty.rewards.enums.ProgrammeStatus;
import jakarta.persistence.*;
import lombok.*;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "challenges")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Challenge {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "challenge_id", updatable = false, nullable = false, length = 36)
    private UUID challengeId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "programme_id", nullable = false, length = 36)
    private UUID programmeId;

    @Column(name = "name", length = 100, nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false)
    private ChallengeType type;

    @Column(name = "criteria", columnDefinition = "TEXT")
    private String criteria;

    @Column(name = "bonus_points", nullable = false)
    private Integer bonusPoints;

    @Column(name = "start_at")
    private LocalDateTime startAt;

    @Column(name = "end_at")
    private LocalDateTime endAt;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ProgrammeStatus status;
}
