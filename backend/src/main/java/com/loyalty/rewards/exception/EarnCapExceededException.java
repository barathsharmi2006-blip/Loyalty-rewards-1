package com.loyalty.rewards.exception;

public class EarnCapExceededException extends RuntimeException {
    public EarnCapExceededException(String message) {
        super(message);
    }
}
