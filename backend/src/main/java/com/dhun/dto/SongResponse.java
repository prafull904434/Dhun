package com.dhun.dto;

import com.dhun.model.Song;

public record SongResponse(
        String id,
        String title,
        String artist,
        String album,
        Integer duration,
        String audioUrl,
        String coverImageUrl,
        /** true = a 30-second preview from an outside API, not a song stored in Dhun. */
        boolean external
) {
    public static SongResponse from(Song song) {
        return new SongResponse(song.getId(), song.getTitle(), song.getArtist(), song.getAlbum(),
                song.getDuration(), song.getAudioUrl(), song.getCoverImageUrl(), false);
    }
}
