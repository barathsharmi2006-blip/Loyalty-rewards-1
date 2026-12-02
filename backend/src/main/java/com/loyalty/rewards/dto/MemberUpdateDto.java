package com.loyalty.rewards.dto;

import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class MemberUpdateDto {
    private String name;
    private String email;
}
