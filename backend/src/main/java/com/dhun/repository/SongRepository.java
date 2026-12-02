package com.dhun.repository;

import com.dhun.model.Song;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface SongRepository extends MongoRepository<Song, String> {

    // Spring Data builds the query from the method name (user input is regex-escaped).
    List<Song> findByTitleContainingIgnoreCaseOrArtistContainingIgnoreCase(String title, String artist);

    List<Song> findByArtistContainingIgnoreCase(String artist);

    List<Song> findByUploadedByIsNotNullOrderByCreatedAtDesc();
}
