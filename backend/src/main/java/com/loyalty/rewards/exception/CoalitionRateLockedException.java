package com.loyalty.rewards.exception;

public class CoalitionRateLockedException extends RuntimeException {
    public CoalitionRateLockedException(String message) {
        super(message);
    }
}
