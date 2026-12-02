package com.dhun.dto;

import java.util.List;

public record ArtistDetailResponse(
        String id,
        String name,
        String imageUrl,
        boolean favorite,
        List<SongResponse> songs
) {
}
