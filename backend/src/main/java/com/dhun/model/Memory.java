package com.dhun.model;

import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.index.CompoundIndex;
import org.springframework.data.mongodb.core.mapping.Document;

import java.time.Instant;

/**
 * A note a user writes about a song ("this song reminds me of...").
 * The compound index serves both "all my memories" and "my memories for this song".
 */
@Document("memories")
@CompoundIndex(name = "user_song", def = "{'userId': 1, 'songId': 1}")
public class Memory {

    @Id
    private String id;

    private String userId;

    private String songId;

    private String text;

    private Instant createdAt;

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }

    public String getSongId() { return songId; }
    public void setSongId(String songId) { this.songId = songId; }

    public String getText() { return text; }
    public void setText(String text) { this.text = text; }

    public Instant getCreatedAt() { return createdAt; }
    public void setCreatedAt(Instant createdAt) { this.createdAt = createdAt; }
}
