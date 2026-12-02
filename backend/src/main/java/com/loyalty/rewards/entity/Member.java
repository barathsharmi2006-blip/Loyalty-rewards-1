package com.loyalty.rewards.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "members", uniqueConstraints = {
        @UniqueConstraint(columnNames = {"customer_id"})
})
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Member {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "member_id", updatable = false, nullable = false, length = 36)
    private UUID memberId;

    @Column(name = "customer_id", length = 60, nullable = false, unique = true, updatable = false)
    private String customerId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "programme_id", length = 36)
    private UUID programmeId;

    @Column(name = "phone", length = 15, nullable = false)
    private String phone;

    @Column(name = "email", length = 150)
    private String email;

    @Column(name = "name", length = 100)
    private String name;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "tier_id", length = 36)
    private UUID tierId;

    @Column(name = "current_balance", nullable = false)
    @Builder.Default
    private Integer currentBalance = 0;

    @CreationTimestamp
    @Column(name = "enrolled_at", updatable = false)
    private LocalDateTime enrolledAt;

    @Column(name = "last_earn_at")
    private LocalDateTime lastEarnAt;
}
