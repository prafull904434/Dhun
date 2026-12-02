package com.dhun.service;

import com.dhun.dto.PlaylistRequest;
import com.dhun.dto.PlaylistResponse;
import com.dhun.dto.SongResponse;
import com.dhun.exception.ForbiddenException;
import com.dhun.exception.ResourceNotFoundException;
import com.dhun.model.Playlist;
import com.dhun.repository.PlaylistRepository;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

@Service
public class PlaylistService {

    private final PlaylistRepository playlistRepository;
    private final SongService songService;

    public PlaylistService(PlaylistRepository playlistRepository, SongService songService) {
        this.playlistRepository = playlistRepository;
        this.songService = songService;
    }

    public PlaylistResponse create(String userId, PlaylistRequest request) {
        Playlist playlist = new Playlist();
        playlist.setName(request.name().trim());
        playlist.setUserId(userId);
        playlist.setCreatedAt(Instant.now());
        return toResponse(playlistRepository.save(playlist));
    }

    public List<PlaylistResponse> getUserPlaylists(String userId) {
        List<Playlist> playlists = playlistRepository.findByUserIdOrderByCreatedAtDesc(userId);

        // Load the songs of all playlists in a single query instead of one query per playlist.
        List<String> allSongIds = playlists.stream()
                .flatMap(p -> p.getSongIds().stream()).distinct().toList();
        Map<String, SongResponse> songsById = songService.getSongsByIds(allSongIds).stream()
                .collect(Collectors.toMap(SongResponse::id, Function.identity()));

        return playlists.stream().map(p -> toResponse(p, songsById)).toList();
    }

    public PlaylistResponse getPlaylist(String userId, String playlistId) {
        return toResponse(findOwnedPlaylist(userId, playlistId));
    }

    public PlaylistResponse rename(String userId, String playlistId, PlaylistRequest request) {
        Playlist playlist = findOwnedPlaylist(userId, playlistId);
        playlist.setName(request.name().trim());
        return toResponse(playlistRepository.save(playlist));
    }

    public void delete(String userId, String playlistId) {
        playlistRepository.delete(findOwnedPlaylist(userId, playlistId));
    }

    public PlaylistResponse addSong(String userId, String playlistId, String songId) {
        Playlist playlist = findOwnedPlaylist(userId, playlistId);
        songService.ensureExists(songId);
        if (!playlist.getSongIds().contains(songId)) {
            playlist.getSongIds().add(songId);
            playlist = playlistRepository.save(playlist);
        }
        return toResponse(playlist);
    }

    public PlaylistResponse removeSong(String userId, String playlistId, String songId) {
        Playlist playlist = findOwnedPlaylist(userId, playlistId);
        if (playlist.getSongIds().remove(songId)) {
            playlist = playlistRepository.save(playlist);
        }
        return toResponse(playlist);
    }

    /** Every edit goes through here, so a user can never change another user's playlist. */
    private Playlist findOwnedPlaylist(String userId, String playlistId) {
        Playlist playlist = playlistRepository.findById(playlistId)
                .orElseThrow(() -> new ResourceNotFoundException("Playlist not found"));
        if (!playlist.getUserId().equals(userId)) {
            throw new ForbiddenException("You can only access your own playlists");
        }
        return playlist;
    }

    private PlaylistResponse toResponse(Playlist playlist) {
        return new PlaylistResponse(playlist.getId(), playlist.getName(), playlist.getSongIds(),
                songService.getSongsByIds(playlist.getSongIds()), playlist.getCreatedAt());
    }

    private PlaylistResponse toResponse(Playlist playlist, Map<String, SongResponse> songsById) {
        List<SongResponse> songs = playlist.getSongIds().stream()
                .map(songsById::get).filter(Objects::nonNull).collect(Collectors.toCollection(ArrayList::new));
        return new PlaylistResponse(playlist.getId(), playlist.getName(), playlist.getSongIds(),
                songs, playlist.getCreatedAt());
    }
}
