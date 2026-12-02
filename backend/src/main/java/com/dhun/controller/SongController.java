package com.dhun.controller;

import com.dhun.dto.SongResponse;
import com.dhun.service.SongService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/songs")
public class SongController {

    private final SongService songService;

    public SongController(SongService songService) {
        this.songService = songService;
    }

    @GetMapping
    public ResponseEntity<List<SongResponse>> getAllSongs() {
        return ResponseEntity.ok(songService.getAllSongs());
    }

    @GetMapping("/trending")
    public ResponseEntity<List<SongResponse>> getTrending() {
        return ResponseEntity.ok(songService.getTrending());
    }

    @GetMapping("/{id}")
    public ResponseEntity<SongResponse> getSong(@PathVariable String id) {
        return ResponseEntity.ok(songService.getSong(id));
    }
}
