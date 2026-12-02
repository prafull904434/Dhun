package com.dhun.controller;

import com.dhun.dto.PlaylistRequest;
import com.dhun.dto.PlaylistResponse;
import com.dhun.service.PlaylistService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/playlists")
public class PlaylistController {

    private final PlaylistService playlistService;

    public PlaylistController(PlaylistService playlistService) {
        this.playlistService = playlistService;
    }

    @PostMapping
    public ResponseEntity<PlaylistResponse> create(@AuthenticationPrincipal String userId,
                                                   @Valid @RequestBody PlaylistRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(playlistService.create(userId, request));
    }

    @GetMapping
    public ResponseEntity<List<PlaylistResponse>> getMyPlaylists(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(playlistService.getUserPlaylists(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PlaylistResponse> getPlaylist(@AuthenticationPrincipal String userId,
                                                        @PathVariable String id) {
        return ResponseEntity.ok(playlistService.getPlaylist(userId, id));
    }

    @PutMapping("/{id}")
    public ResponseEntity<PlaylistResponse> rename(@AuthenticationPrincipal String userId, @PathVariable String id,
                                                   @Valid @RequestBody PlaylistRequest request) {
        return ResponseEntity.ok(playlistService.rename(userId, id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal String userId, @PathVariable String id) {
        playlistService.delete(userId, id);
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/{id}/songs/{songId}")
    public ResponseEntity<PlaylistResponse> addSong(@AuthenticationPrincipal String userId,
                                                    @PathVariable String id, @PathVariable String songId) {
        return ResponseEntity.ok(playlistService.addSong(userId, id, songId));
    }

    @DeleteMapping("/{id}/songs/{songId}")
    public ResponseEntity<PlaylistResponse> removeSong(@AuthenticationPrincipal String userId,
                                                       @PathVariable String id, @PathVariable String songId) {
        return ResponseEntity.ok(playlistService.removeSong(userId, id, songId));
    }
}
