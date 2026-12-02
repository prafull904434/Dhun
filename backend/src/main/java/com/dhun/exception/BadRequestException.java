package com.dhun.exception;

/** Turned into a 400, e.g. when an uploaded file has the wrong type. */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
