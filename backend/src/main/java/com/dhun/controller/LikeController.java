package com.dhun.controller;

import com.dhun.dto.SongResponse;
import com.dhun.service.LikeService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** @AuthenticationPrincipal is the user ID that JwtAuthFilter took from the token. */
@RestController
@RequestMapping("/api/likes")
public class LikeController {

    private final LikeService likeService;

    public LikeController(LikeService likeService) {
        this.likeService = likeService;
    }

    @GetMapping
    public ResponseEntity<List<SongResponse>> getLikedSongs(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(likeService.getLikedSongs(userId));
    }

    @PostMapping("/{songId}")
    public ResponseEntity<Void> like(@AuthenticationPrincipal String userId, @PathVariable String songId) {
        likeService.likeSong(userId, songId);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{songId}")
    public ResponseEntity<Void> unlike(@AuthenticationPrincipal String userId, @PathVariable String songId) {
        likeService.unlikeSong(userId, songId);
        return ResponseEntity.noContent().build();
    }
}
