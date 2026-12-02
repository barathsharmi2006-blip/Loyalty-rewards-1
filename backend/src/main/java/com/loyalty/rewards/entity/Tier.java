package com.loyalty.rewards.entity;

import jakarta.persistence.*;
import lombok.*;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.util.UUID;

@Entity
@Table(name = "tiers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Tier {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "tier_id", updatable = false, nullable = false, length = 36)
    private UUID tierId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "programme_id", nullable = false, length = 36)
    private UUID programmeId;

    @Column(name = "name", length = 50, nullable = false)
    private String name;

    @Column(name = "level", nullable = false)
    private Integer level; // 1=Bronze, 2=Silver, 3=Gold, 4=Platinum

    @Column(name = "entry_points", nullable = false)
    private Integer entryPoints;

    @Column(name = "benefits", columnDefinition = "TEXT")
    private String benefits;

    @Column(name = "protection_months")
    @Builder.Default
    private Integer protectionMonths = 12;
}
