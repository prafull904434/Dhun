package com.dhun.repository;

import com.dhun.model.Playlist;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface PlaylistRepository extends MongoRepository<Playlist, String> {

    List<Playlist> findByUserIdOrderByCreatedAtDesc(String userId);
}
