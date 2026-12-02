package com.dhun.repository;

import com.dhun.model.Memory;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface MemoryRepository extends MongoRepository<Memory, String> {

    List<Memory> findByUserIdOrderByCreatedAtDesc(String userId);

    List<Memory> findByUserIdAndSongIdOrderByCreatedAtDesc(String userId, String songId);
}
