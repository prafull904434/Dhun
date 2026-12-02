package com.dhun.dto;

import java.time.Instant;

/** The same JSON shape for every error, e.g. { "status": 404, "message": "Song not found" }. */
public record ErrorResponse(int status, String message, Instant timestamp) {

    public ErrorResponse(int status, String message) {
        this(status, message, Instant.now());
    }
}
