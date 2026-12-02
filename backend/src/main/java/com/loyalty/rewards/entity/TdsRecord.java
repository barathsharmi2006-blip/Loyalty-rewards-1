package com.loyalty.rewards.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "tds_records")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class TdsRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "tds_id", updatable = false, nullable = false, length = 36)
    private UUID tdsId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "member_id", nullable = false, length = 36)
    private UUID memberId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "programme_id", nullable = false, length = 36)
    private UUID programmeId;

    @Column(name = "financial_year", length = 7, nullable = false)
    private String financialYear; // e.g. "2026-27"

    @Column(name = "cumulative_value", precision = 10, scale = 2, nullable = false)
    private BigDecimal cumulativeValue;

    @Column(name = "tds_deducted", precision = 8, scale = 2, nullable = false)
    private BigDecimal tdsDeducted;

    @Column(name = "form_16a_url", length = 300)
    private String form16aUrl;

    @CreationTimestamp
    @Column(name = "generated_at")
    private LocalDate generatedAt;
}
