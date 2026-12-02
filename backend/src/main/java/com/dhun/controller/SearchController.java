package com.dhun.controller;

import com.dhun.dto.SearchResponse;
import com.dhun.dto.SongResponse;
import com.dhun.service.ArtistService;
import com.dhun.service.ExternalMusicService;
import com.dhun.service.SongService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/search")
public class SearchController {

    private final SongService songService;
    private final ArtistService artistService;
    private final ExternalMusicService externalMusicService;

    public SearchController(SongService songService, ArtistService artistService,
                            ExternalMusicService externalMusicService) {
        this.songService = songService;
        this.artistService = artistService;
        this.externalMusicService = externalMusicService;
    }

    /**
     * GET /api/search?q=arijit - matching Dhun songs (by title or artist) and artists.
     * If no Dhun song matches, we also ask the public iTunes API and return its previews.
     */
    @GetMapping
    public ResponseEntity<SearchResponse> search(@RequestParam(name = "q", defaultValue = "") String q) {
        List<SongResponse> songs = songService.search(q);
        String query = q.trim();

        List<SongResponse> external = List.of();
        boolean externalAvailable = true;
        if (songs.isEmpty() && !query.isEmpty()) {
            Optional<List<SongResponse>> result = externalMusicService.search(query);
            external = result.orElse(List.of());
            externalAvailable = result.isPresent();
        }
        return ResponseEntity.ok(new SearchResponse(songs, artistService.search(q), external, externalAvailable));
    }
}
