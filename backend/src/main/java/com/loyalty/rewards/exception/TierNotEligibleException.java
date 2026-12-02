package com.loyalty.rewards.exception;

public class TierNotEligibleException extends RuntimeException {
    public TierNotEligibleException(String message) {
        super(message);
    }
}
