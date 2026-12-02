package com.loyalty.rewards.entity;

import com.loyalty.rewards.enums.EventType;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "points_ledger")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PointsLedger {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "ledger_id", updatable = false, nullable = false, length = 36)
    private UUID ledgerId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "member_id", nullable = false, length = 36)
    private UUID memberId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "programme_id", nullable = false, length = 36)
    private UUID programmeId;

    @Enumerated(EnumType.STRING)
    @Column(name = "event_type", nullable = false)
    private EventType eventType;

    @Column(name = "points", nullable = false)
    private Integer points; // positive = credit, negative = debit

    @Column(name = "reference_id", length = 100)
    private String referenceId;

    @Column(name = "earn_date")
    private LocalDate earnDate;

    @Column(name = "expiry_date")
    private LocalDate expiryDate;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false, nullable = false)
    private LocalDateTime createdAt;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "agent_id", length = 36)
    private UUID agentId;
}
