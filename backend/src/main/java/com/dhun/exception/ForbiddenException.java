package com.dhun.exception;

/** Turned into a 403, e.g. when a user tries to edit someone else's playlist. */
public class ForbiddenException extends RuntimeException {

    public ForbiddenException(String message) {
        super(message);
    }
}
