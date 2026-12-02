package com.dhun.dto;

import java.util.List;

/**
 * songs/artists come from Dhun's own catalog.
 * externalSongs are previews from a public music API, filled only when no Dhun song matches.
 * externalAvailable is false when that API could not be reached.
 */
public record SearchResponse(
        List<SongResponse> songs,
        List<ArtistResponse> artists,
        List<SongResponse> externalSongs,
        boolean externalAvailable
) {
}
