package com.dhun.controller;

import com.dhun.dto.MemoryRequest;
import com.dhun.dto.MemoryResponse;
import com.dhun.service.MemoryService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

/** Song Memories: a private diary of what songs remind the user of. */
@RestController
@RequestMapping("/api/memories")
public class MemoryController {

    private final MemoryService memoryService;

    public MemoryController(MemoryService memoryService) {
        this.memoryService = memoryService;
    }

    @GetMapping
    public ResponseEntity<List<MemoryResponse>> getMyMemories(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(memoryService.getMyMemories(userId));
    }

    @GetMapping("/song/{songId}")
    public ResponseEntity<List<MemoryResponse>> getForSong(@AuthenticationPrincipal String userId,
                                                           @PathVariable String songId) {
        return ResponseEntity.ok(memoryService.getMemoriesForSong(userId, songId));
    }

    @PostMapping("/song/{songId}")
    public ResponseEntity<MemoryResponse> create(@AuthenticationPrincipal String userId, @PathVariable String songId,
                                                 @Valid @RequestBody MemoryRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(memoryService.create(userId, songId, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@AuthenticationPrincipal String userId, @PathVariable String id) {
        memoryService.delete(userId, id);
        return ResponseEntity.noContent().build();
    }
}
