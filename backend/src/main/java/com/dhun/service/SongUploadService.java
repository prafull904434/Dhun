package com.dhun.service;

import com.dhun.dto.SongResponse;
import com.dhun.exception.BadRequestException;
import com.dhun.exception.ResourceNotFoundException;
import com.dhun.model.Artist;
import com.dhun.model.Song;
import com.dhun.repository.ArtistRepository;
import com.dhun.repository.SongRepository;
import org.bson.types.ObjectId;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;

/**
 * Admins upload songs here. Files are saved in the media folder under a name we generate
 * (the song ID), never under the uploaded file name, so nobody can write outside that folder.
 */
@Service
public class SongUploadService {

    private static final Logger log = LoggerFactory.getLogger(SongUploadService.class);

    private static final long MAX_AUDIO_BYTES = 20L * 1024 * 1024;
    private static final long MAX_IMAGE_BYTES = 5L * 1024 * 1024;
    private static final int MAX_TEXT = 100;
    private static final Pattern UPLOADED_COVER = Pattern.compile("/media/covers/[0-9a-f]{24}\\.[a-z]+");

    /** Allowed file extensions and the content types browsers send for them. */
    private static final Map<String, List<String>> AUDIO_TYPES = Map.of(
            "mp3", List.of("audio/mpeg", "audio/mp3"),
            "m4a", List.of("audio/mp4", "audio/x-m4a", "audio/aac"),
            "ogg", List.of("audio/ogg"),
            "wav", List.of("audio/wav", "audio/x-wav", "audio/wave"));
    private static final Map<String, List<String>> IMAGE_TYPES = Map.of(
            "jpg", List.of("image/jpeg"),
            "jpeg", List.of("image/jpeg"),
            "png", List.of("image/png"),
            "webp", List.of("image/webp"));

    private final SongRepository songRepository;
    private final ArtistRepository artistRepository;
    private final Path mediaDir;

    public SongUploadService(SongRepository songRepository, ArtistRepository artistRepository,
                             @Value("${dhun.media.dir}") String mediaDir) {
        this.songRepository = songRepository;
        this.artistRepository = artistRepository;
        this.mediaDir = Path.of(mediaDir).toAbsolutePath().normalize();
    }

    public SongResponse upload(String adminId, String title, String artist, String album, Integer duration,
                               MultipartFile audio, MultipartFile cover) {
        String cleanTitle = requireText(title, "Title");
        String cleanArtist = requireText(artist, "Artist");
        String cleanAlbum = album == null || album.isBlank() ? "Single" : limit(album.trim(), "Album");

        String audioExt = checkFile(audio, AUDIO_TYPES, MAX_AUDIO_BYTES, "Audio file", "MP3, M4A, OGG or WAV");
        boolean hasCover = cover != null && !cover.isEmpty();
        String coverExt = hasCover ? checkFile(cover, IMAGE_TYPES, MAX_IMAGE_BYTES, "Cover image", "JPG, PNG or WEBP") : null;

        String id = new ObjectId().toHexString();
        List<Path> written = new ArrayList<>();
        try {
            String audioName = id + "." + audioExt;
            written.add(save(audio, "audio", audioName));
            String coverUrl = null;
            if (hasCover) {
                String coverName = id + "." + coverExt;
                written.add(save(cover, "covers", coverName));
                coverUrl = "/media/covers/" + coverName;
            }

            Song song = new Song();
            song.setId(id);
            song.setTitle(cleanTitle);
            song.setArtist(cleanArtist);
            song.setAlbum(cleanAlbum);
            song.setDuration(duration != null && duration > 0 ? duration : null);
            song.setAudioUrl("/media/audio/" + audioName);
            song.setCoverImageUrl(coverUrl);
            song.setUploadedBy(adminId);
            song.setCreatedAt(Instant.now());
            song = songRepository.save(song);

            createMissingArtists(cleanArtist, coverUrl);
            return SongResponse.from(song);
        } catch (IOException | RuntimeException e) {
            written.forEach(this::deleteQuietly); // don't leave half an upload behind
            if (e instanceof RuntimeException re) {
                throw re;
            }
            throw new IllegalStateException("Could not save the uploaded file", e);
        }
    }

    public List<SongResponse> getUploadedSongs() {
        return songRepository.findByUploadedByIsNotNullOrderByCreatedAtDesc().stream()
                .map(SongResponse::from).toList();
    }

    /** Only uploaded songs can be deleted - the built-in catalog is re-created on every start anyway. */
    public void delete(String songId) {
        Song song = songRepository.findById(songId)
                .filter(s -> s.getUploadedBy() != null)
                .orElseThrow(() -> new ResourceNotFoundException("Uploaded song not found"));
        songRepository.delete(song);
        deleteQuietly(mediaFile(song.getAudioUrl(), "audio", songId));
        deleteQuietly(mediaFile(song.getCoverImageUrl(), "covers", songId));
        removeArtistsWithoutSongs(song.getArtist());
        // Liked lists and playlists may still hold the ID; they skip songs that no longer exist.
    }

    /**
     * Removes artists that were created by an upload and now have no songs left.
     * Built-in artists are kept: they have a photo or a built-in cover (e.g. /media/covers/7.jpg),
     * while upload-created ones have no image or an uploaded cover named after a song ID.
     */
    private void removeArtistsWithoutSongs(String artistField) {
        for (String name : artistField.split(",")) {
            String clean = name.trim();
            if (clean.isEmpty() || !songRepository.findByArtistContainingIgnoreCase(clean).isEmpty()) {
                continue;
            }
            artistRepository.findByNameContainingIgnoreCase(clean).stream()
                    .filter(a -> a.getName().equalsIgnoreCase(clean))
                    .filter(a -> a.getImageUrl() == null || UPLOADED_COVER.matcher(a.getImageUrl()).matches())
                    .forEach(artistRepository::delete);
        }
    }

    /** "Ali Sethi, Shae Gill" -> make sure both artists exist, so they show up in search and on /artist. */
    private void createMissingArtists(String artistField, String imageUrl) {
        for (String name : artistField.split(",")) {
            String clean = name.trim();
            if (clean.isEmpty() || artistRepository.existsByNameIgnoreCase(clean)) {
                continue;
            }
            Artist artist = new Artist();
            artist.setId(uniqueArtistId(clean));
            artist.setName(clean);
            artist.setImageUrl(imageUrl);
            artistRepository.save(artist);
        }
    }

    private String uniqueArtistId(String name) {
        String base = name.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9]+", "-").replaceAll("(^-|-$)", "");
        if (base.isEmpty()) {
            base = "artist";
        }
        String id = base;
        for (int i = 2; artistRepository.existsById(id); i++) {
            id = base + "-" + i;
        }
        return id;
    }

    private String checkFile(MultipartFile file, Map<String, List<String>> allowed, long maxBytes,
                             String label, String allowedText) {
        if (file == null || file.isEmpty()) {
            throw new BadRequestException(label + " is required");
        }
        if (file.getSize() > maxBytes) {
            throw new BadRequestException(label + " is too large (max " + maxBytes / (1024 * 1024) + " MB)");
        }
        String name = file.getOriginalFilename() == null ? "" : file.getOriginalFilename();
        int dot = name.lastIndexOf('.');
        String ext = dot < 0 ? "" : name.substring(dot + 1).toLowerCase(Locale.ROOT);
        String type = file.getContentType() == null ? "" : file.getContentType().toLowerCase(Locale.ROOT);
        // Both the extension and the content type must match, e.g. "song.mp3" sent as audio/mpeg.
        if (!allowed.containsKey(ext) || !allowed.get(ext).contains(type)) {
            throw new BadRequestException(label + " must be " + allowedText);
        }
        return ext.equals("jpeg") ? "jpg" : ext;
    }

    private Path save(MultipartFile file, String folder, String fileName) throws IOException {
        Path dir = mediaDir.resolve(folder);
        Files.createDirectories(dir);
        Path target = dir.resolve(fileName);
        try (InputStream in = file.getInputStream()) {
            Files.copy(in, target);
        }
        return target;
    }

    /** Turns "/media/audio/<id>.mp3" back into a path - only for files this service created. */
    private Path mediaFile(String url, String folder, String songId) {
        if (url == null) {
            return null;
        }
        String fileName = url.substring(url.lastIndexOf('/') + 1);
        if (!fileName.startsWith(songId + ".")) {
            return null;
        }
        return mediaDir.resolve(folder).resolve(fileName);
    }

    private void deleteQuietly(Path path) {
        if (path == null) {
            return;
        }
        try {
            Files.deleteIfExists(path);
        } catch (IOException e) {
            log.warn("Could not delete {}", path, e);
        }
    }

    private static String requireText(String value, String label) {
        if (value == null || value.isBlank()) {
            throw new BadRequestException(label + " is required");
        }
        return limit(value.trim(), label);
    }

    private static String limit(String value, String label) {
        if (value.length() > MAX_TEXT) {
            throw new BadRequestException(label + " must be at most " + MAX_TEXT + " characters");
        }
        return value;
    }
}
