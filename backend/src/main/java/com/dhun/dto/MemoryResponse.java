package com.dhun.dto;

import java.time.Instant;

public record MemoryResponse(String id, String text, Instant createdAt, SongResponse song) {
}
