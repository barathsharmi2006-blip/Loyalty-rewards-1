package com.loyalty.rewards.entity;

import jakarta.persistence.*;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;

import java.time.LocalDateTime;
import java.util.UUID;

@Entity
@Table(name = "member_badges")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberBadge {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "badge_id", updatable = false, nullable = false, length = 36)
    private UUID badgeId;

    @JdbcTypeCode(SqlTypes.VARCHAR)
    @Column(name = "member_id", nullable = false, length = 36)
    private UUID memberId;

    @Column(name = "badge_type", length = 100, nullable = false)
    private String badgeType;

    @CreationTimestamp
    @Column(name = "earned_at", updatable = false)
    private LocalDateTime earnedAt;

    @Column(name = "is_featured", nullable = false)
    @Builder.Default
    private Boolean isFeatured = false;
}
