package com.dhun.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

@Document("users")
public class User {

    @Id
    private String id;

    private String name;

    @Indexed(unique = true)
    private String email;

    /** BCrypt hash - the plain password is never stored. */
    private String password;

    private List<String> likedSongIds = new ArrayList<>();

    private List<String> favoriteArtistIds = new ArrayList<>();

    /** Song IDs, most recent first. */
    private List<String> recentlyPlayed = new ArrayList<>();

    private Instant createdAt;

    /** "USER" or "ADMIN". Only admins can add songs. */
    private String role = Role.USER;

    public static final class Role {
        public static final String USER = "USER";
        public static final String ADMIN = "ADMIN";

        private Role() {
        }
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getPassword() { return password; }
    public void setPassword(String password) { this.password = password; }

    public List<String> getLikedSongIds() { return likedSongIds; }
    public void setLikedSongIds(List<String> likedSongIds) { this.likedSongIds = likedSongIds; }

    public List<String> getFavoriteArtistIds() { return favoriteArtistIds; }
    public void setFavoriteArtistIds(List<String> favoriteArtistIds) { this.favoriteArtistIds = favoriteArtistIds; }

    public List<String> getRecentlyPlayed() { return recentlyPlayed; }
    public void setRecentlyPlayed(List<String> recentlyPlayed) { this.recentlyPlayed = recentlyPlayed; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }

    public String getRole() { return role == null ? Role.USER : role; }
    public void setRole(String role) { this.role = role; }
}
