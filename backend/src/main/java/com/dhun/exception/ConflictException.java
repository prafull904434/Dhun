package com.dhun.exception;

/** Turned into a 409, e.g. when the email is already registered. */
public class ConflictException extends RuntimeException {

    public ConflictException(String message) {
        super(message);
    }
}
