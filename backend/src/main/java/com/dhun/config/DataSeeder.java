package com.dhun.config;

import com.dhun.model.Artist;
import com.dhun.model.Song;
import com.dhun.repository.ArtistRepository;
import com.dhun.repository.SongRepository;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.io.ClassPathResource;
import org.springframework.dao.DataAccessException;
import org.springframework.stereotype.Component;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.List;

/**
 * Loads the song and artist catalog from seed/*.json on startup.
 * Records use fixed IDs, so running it again updates them instead of creating duplicates.
 *
 * Audio: if media/audio/{id}.mp3 exists it is used, otherwise a free demo track is used
 * so every song can still be played.
 */
@Component
public class DataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataSeeder.class);
    private static final int DEMO_TRACK_COUNT = 16;

    private final SongRepository songRepository;
    private final ArtistRepository artistRepository;
    private final ObjectMapper objectMapper;
    private final Path mediaDir;

    public DataSeeder(SongRepository songRepository, ArtistRepository artistRepository, ObjectMapper objectMapper,
                      @Value("${dhun.media.dir}") String mediaDir) {
        this.songRepository = songRepository;
        this.artistRepository = artistRepository;
        this.objectMapper = objectMapper;
        this.mediaDir = Path.of(mediaDir);
    }

    record SeedSong(String id, String title, String artist, String album) {
    }

    record SeedArtist(String id, String name, String image) {
    }

    @Override
    public void run(String... args) throws IOException {
        List<SeedSong> songs = read("seed/songs.json", new TypeReference<>() { });
        List<SeedArtist> artists = read("seed/artists.json", new TypeReference<>() { });

        try {
            songs.forEach(this::upsertSong);
            artists.forEach(a -> upsertArtist(a, songs));
            log.info("Seeded {} songs and {} artists", songs.size(), artists.size());
        } catch (DataAccessException e) {
            // Let the app start anyway - API calls will return 503 until MongoDB is back.
            log.warn("MongoDB is not reachable, skipping seed data: {}", e.getMessage());
        }
    }

    private void upsertSong(SeedSong seed) {
        Song song = songRepository.findById(seed.id()).orElseGet(Song::new); // keeps playCount on re-runs
        song.setId(seed.id());
        song.setTitle(seed.title());
        song.setArtist(seed.artist());
        song.setAlbum(seed.album());
        song.setCoverImageUrl("/media/covers/" + seed.id() + ".jpg");
        song.setAudioUrl(audioUrlFor(seed.id()));
        songRepository.save(song);
    }

    private void upsertArtist(SeedArtist seed, List<SeedSong> songs) {
        Artist artist = new Artist();
        artist.setId(seed.id());
        artist.setName(seed.name());
        if (seed.image() != null) {
            artist.setImageUrl("/media/artists/" + seed.image());
        } else {
            // No photo: use the cover of the artist's first song.
            artist.setImageUrl(songs.stream()
                    .filter(s -> s.artist().toLowerCase().contains(seed.name().toLowerCase()))
                    .findFirst()
                    .map(s -> "/media/covers/" + s.id() + ".jpg")
                    .orElse(null));
        }
        artistRepository.save(artist);
    }

    private String audioUrlFor(String songId) {
        if (Files.isRegularFile(mediaDir.resolve("audio").resolve(songId + ".mp3"))) {
            return "/media/audio/" + songId + ".mp3";
        }
        int demo = (Math.abs(songId.hashCode()) % DEMO_TRACK_COUNT) + 1;
        return "https://www.soundhelix.com/examples/mp3/SoundHelix-Song-" + demo + ".mp3";
    }

    private <T> T read(String path, TypeReference<T> type) throws IOException {
        try (InputStream in = new ClassPathResource(path).getInputStream()) {
            return objectMapper.readValue(in, type);
        }
    }
}
