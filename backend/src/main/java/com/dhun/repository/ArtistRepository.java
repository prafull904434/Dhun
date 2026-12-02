package com.dhun.repository;

import com.dhun.model.Artist;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.List;

public interface ArtistRepository extends MongoRepository<Artist, String> {

    List<Artist> findByNameContainingIgnoreCase(String name);

    boolean existsByNameIgnoreCase(String name);
}
