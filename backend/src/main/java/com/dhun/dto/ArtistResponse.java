package com.dhun.dto;

import com.dhun.model.Artist;

public record ArtistResponse(String id, String name, String imageUrl) {

    public static ArtistResponse from(Artist artist) {
        return new ArtistResponse(artist.getId(), artist.getName(), artist.getImageUrl());
    }
}
