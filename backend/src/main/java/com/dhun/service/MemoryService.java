package com.dhun.service;

import com.dhun.dto.MemoryRequest;
import com.dhun.dto.MemoryResponse;
import com.dhun.dto.SongResponse;
import com.dhun.exception.ForbiddenException;
import com.dhun.exception.ResourceNotFoundException;
import com.dhun.model.Memory;
import com.dhun.repository.MemoryRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.List;
import java.util.Map;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class MemoryService {

    private final MemoryRepository memoryRepository;
    private final SongService songService;

    public MemoryService(MemoryRepository memoryRepository, SongService songService) {
        this.memoryRepository = memoryRepository;
        this.songService = songService;
    }

    public MemoryResponse create(String userId, String songId, MemoryRequest request) {
        SongResponse song = songService.getSong(songId); // 404 if the song does not exist

        Memory memory = new Memory();
        memory.setUserId(userId);
        memory.setSongId(songId);
        memory.setText(request.text().trim());
        memory.setCreatedAt(Instant.now());
        memory = memoryRepository.save(memory);

        return new MemoryResponse(memory.getId(), memory.getText(), memory.getCreatedAt(), song);
    }

    /** All of the user's memories, newest first. Songs are loaded in one query. */
    public List<MemoryResponse> getMyMemories(String userId) {
        List<Memory> memories = memoryRepository.findByUserIdOrderByCreatedAtDesc(userId);
        List<String> songIds = memories.stream().map(Memory::getSongId).distinct().toList();
        Map<String, SongResponse> songs = songService.getSongsByIds(songIds).stream()
                .collect(Collectors.toMap(SongResponse::id, Function.identity()));

        return memories.stream()
                .filter(m -> songs.containsKey(m.getSongId()))
                .map(m -> new MemoryResponse(m.getId(), m.getText(), m.getCreatedAt(), songs.get(m.getSongId())))
                .toList();
    }

    public List<MemoryResponse> getMemoriesForSong(String userId, String songId) {
        SongResponse song = songService.getSong(songId);
        return memoryRepository.findByUserIdAndSongIdOrderByCreatedAtDesc(userId, songId).stream()
                .map(m -> new MemoryResponse(m.getId(), m.getText(), m.getCreatedAt(), song))
                .toList();
    }

    public void delete(String userId, String memoryId) {
        Memory memory = memoryRepository.findById(memoryId)
                .orElseThrow(() -> new ResourceNotFoundException("Memory not found"));
        if (!memory.getUserId().equals(userId)) {
            throw new ForbiddenException("You can only delete your own memories");
        }
        memoryRepository.delete(memory);
    }
}
