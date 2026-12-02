package com.loyalty.rewards.entity;

import com.loyalty.rewards.enums.ProgrammeStatus;
import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "programmes")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Programme {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "programme_id", updatable = false, nullable = false, length = 36)
    private UUID programmeId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "tenant_id", nullable = false, length = 36)
    private UUID tenantId;

    @Column(name = "name", length = 100, nullable = false)
    private String name;

    @Column(name = "earn_rate", precision = 6, scale = 4, nullable = false)
    private BigDecimal earnRate;

    @Column(name = "redemption_rate", precision = 6, scale = 4, nullable = false)
    private BigDecimal redemptionRate;

    @Column(name = "expiry_months", nullable = false)
    private Integer expiryMonths;

    @Enumerated(EnumType.STRING)
    @Column(name = "status", nullable = false)
    private ProgrammeStatus status;

    @Column(name = "version", nullable = false)
    @Builder.Default
    private Integer version = 1;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;
}
