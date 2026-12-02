package com.loyalty.rewards.entity;

import jakarta.persistence.*;
import lombok.*;

import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.util.UUID;

@Entity
@Table(name = "coalition_partners")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CoalitionPartner {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "partner_id", updatable = false, nullable = false, length = 36)
    private UUID partnerId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "programme_id", nullable = false, length = 36)
    private UUID programmeId;

    @Column(name = "partner_name", length = 100, nullable = false)
    private String partnerName;

    @Column(name = "earn_exchange_rate", precision = 8, scale = 4, nullable = false)
    private BigDecimal earnExchangeRate;

    @Column(name = "redeem_exchange_rate", precision = 8, scale = 4, nullable = false)
    private BigDecimal redeemExchangeRate;

    @Column(name = "api_endpoint", length = 300)
    private String apiEndpoint;

    @Column(name = "is_active", nullable = false)
    @Builder.Default
    private Boolean isActive = true;
}
