package com.loyalty.rewards.entity;

import com.loyalty.rewards.enums.RedemptionCategory;
import jakarta.persistence.*;
import lombok.*;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.UUID;

@Entity
@Table(name = "rewards_catalogue")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RewardsCatalogue {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "reward_id", updatable = false, nullable = false, length = 36)
    private UUID rewardId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "programme_id", nullable = false, length = 36)
    private UUID programmeId;

    @Column(name = "name", length = 100, nullable = false)
    private String name;

    @Enumerated(EnumType.STRING)
    @Column(name = "category", nullable = false)
    private RedemptionCategory category;

    @Column(name = "points_cost", nullable = false)
    private Integer pointsCost;

    @Column(name = "min_tier_level", nullable = false)
    @Builder.Default
    private Integer minTierLevel = 1;

    @Column(name = "stock")
    private Integer stock; // null = unlimited

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
}
