package com.loyalty.rewards.entity;

import com.loyalty.rewards.enums.FraudStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "fraud_flags")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class FraudFlag {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "flag_id", updatable = false, nullable = false, length = 36)
    private UUID flagId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "member_id", nullable = false, length = 36)
    private UUID memberId;

    @Column(name = "flag_type", length = 100, nullable = false)
    private String flagType;

    @Column(name = "description", columnDefinition = "TEXT")
    private String description;

    @Column(name = "related_event_id", length = 100)
    private String relatedEventId;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    @Builder.Default
    private FraudStatus status = FraudStatus.OPEN;

    @CreationTimestamp
    @Column(name = "flagged_at", updatable = false)
    private LocalDateTime flaggedAt;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "reviewed_by", length = 36)
    private UUID reviewedBy;
}
