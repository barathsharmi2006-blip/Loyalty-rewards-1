package com.loyalty.rewards.entity;

import com.loyalty.rewards.enums.RedemptionStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "redemptions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Redemption {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "redemption_id", updatable = false, nullable = false, length = 36)
    private UUID redemptionId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "member_id", nullable = false, length = 36)
    private UUID memberId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "reward_id", nullable = false, length = 36)
    private UUID rewardId;

    @Column(name = "points_redeemed", nullable = false)
    private Integer pointsRedeemed;

    @Column(name = "redemption_value", precision = 8, scale = 2, nullable = false)
    private BigDecimal redemptionValue;

    @Column(name = "tds_deducted", precision = 6, scale = 2, nullable = false)
    @Builder.Default
    private BigDecimal tdsDeducted = BigDecimal.ZERO;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private RedemptionStatus status = RedemptionStatus.PENDING;

    @Column(name = "fulfilment_ref", length = 200)
    private String fulfilmentRef;

    @CreationTimestamp
    @Column(name = "redeemed_at", updatable = false)
    private LocalDateTime redeemedAt;
}
