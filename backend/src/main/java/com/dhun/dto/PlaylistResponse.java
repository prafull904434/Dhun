package com.dhun.dto;

import java.time.Instant;
import java.util.List;

public record PlaylistResponse(
        String id,
        String name,
        List<String> songIds,
        List<SongResponse> songs,
        Instant createdAt
) {
}
