package com.dhun.controller;

import com.dhun.dto.ArtistDetailResponse;
import com.dhun.dto.ArtistResponse;
import com.dhun.service.ArtistService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/artists")
public class ArtistController {

    private final ArtistService artistService;

    public ArtistController(ArtistService artistService) {
        this.artistService = artistService;
    }

    @GetMapping
    public ResponseEntity<List<ArtistResponse>> getAllArtists() {
        return ResponseEntity.ok(artistService.getAllArtists());
    }

    @GetMapping("/favorites")
    public ResponseEntity<List<ArtistResponse>> getFavorites(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(artistService.getFavoriteArtists(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ArtistDetailResponse> getArtist(@AuthenticationPrincipal String userId,
                                                          @PathVariable String id) {
        return ResponseEntity.ok(artistService.getArtist(userId, id));
    }

    @PostMapping("/{id}/favorite")
    public ResponseEntity<Void> addFavorite(@AuthenticationPrincipal String userId, @PathVariable String id) {
        artistService.addFavorite(userId, id);
        return ResponseEntity.noContent().build();
    }

    @DeleteMapping("/{id}/favorite")
    public ResponseEntity<Void> removeFavorite(@AuthenticationPrincipal String userId, @PathVariable String id) {
        artistService.removeFavorite(userId, id);
        return ResponseEntity.noContent().build();
    }
}
