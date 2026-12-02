package com.dhun.controller;

import com.dhun.dto.SongResponse;
import com.dhun.service.SongUploadService;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import java.util.List;

/** Admin only - SecurityConfig allows /api/admin/** just for ROLE_ADMIN. */
@RestController
@RequestMapping("/api/admin/songs")
public class AdminSongController {

    private final SongUploadService songUploadService;

    public AdminSongController(SongUploadService songUploadService) {
        this.songUploadService = songUploadService;
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ResponseEntity<SongResponse> upload(@AuthenticationPrincipal String adminId,
                                               @RequestParam String title,
                                               @RequestParam String artist,
                                               @RequestParam(required = false) String album,
                                               @RequestParam(required = false) Integer duration,
                                               @RequestPart MultipartFile audio,
                                               @RequestPart(required = false) MultipartFile cover) {
        SongResponse song = songUploadService.upload(adminId, title, artist, album, duration, audio, cover);
        return ResponseEntity.status(HttpStatus.CREATED).body(song);
    }

    @GetMapping
    public ResponseEntity<List<SongResponse>> uploadedSongs() {
        return ResponseEntity.ok(songUploadService.getUploadedSongs());
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable String id) {
        songUploadService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
