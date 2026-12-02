package com.dhun.dto;

import com.dhun.model.User;

import java.util.List;

/** What the frontend sees about a user. The password hash is never included. */
public record UserResponse(
        String id,
        String name,
        String email,
        List<String> likedSongIds,
        List<String> favoriteArtistIds,
        String role
) {
    public static UserResponse from(User user) {
        return new UserResponse(user.getId(), user.getName(), user.getEmail(),
                user.getLikedSongIds(), user.getFavoriteArtistIds(), user.getRole());
    }
}
