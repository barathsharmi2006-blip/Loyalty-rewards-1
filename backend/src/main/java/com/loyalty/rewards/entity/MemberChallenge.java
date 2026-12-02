package com.loyalty.rewards.entity;

import jakarta.persistence.*;
import lombok.*;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "member_challenges")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberChallenge {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "mc_id", updatable = false, nullable = false, length = 36)
    private UUID mcId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "member_id", nullable = false, length = 36)
    private UUID memberId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "challenge_id", nullable = false, length = 36)
    private UUID challengeId;

    @Column(name = "progress", nullable = false)
    @Builder.Default
    private Integer progress = 0;

    @Column(name = "completed", nullable = false)
    @Builder.Default
    private Boolean completed = false;

    @Column(name = "completed_at")
    private LocalDateTime completedAt;

    @Column(name = "bonus_awarded", nullable = false)
    @Builder.Default
    private Boolean bonusAwarded = false;
}
