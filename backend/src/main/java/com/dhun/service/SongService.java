package com.dhun.service;

import com.dhun.dto.SongResponse;
import com.dhun.exception.ResourceNotFoundException;
import com.dhun.model.Song;
import com.dhun.repository.SongRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

@Service
public class SongService {

    public static final String TRENDING_CACHE = "trendingSongs";
    private static final int MAX_QUERY_LENGTH = 100;

    private final SongRepository songRepository;
    private final MongoTemplate mongoTemplate;
    private final int trendingSize;

    public SongService(SongRepository songRepository, MongoTemplate mongoTemplate,
                       @Value("${dhun.trending.size}") int trendingSize) {
        this.songRepository = songRepository;
        this.mongoTemplate = mongoTemplate;
        this.trendingSize = trendingSize;
    }

    public List<SongResponse> getAllSongs() {
        return songRepository.findAll(Sort.by("title")).stream().map(SongResponse::from).toList();
    }

    public SongResponse getSong(String id) {
        return SongResponse.from(songRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Song not found")));
    }

    public void ensureExists(String id) {
        if (!songRepository.existsById(id)) {
            throw new ResourceNotFoundException("Song not found");
        }
    }

    /** Most played songs. Read very often, so it is cached (cleared every few minutes by TrendingCacheRefresher). */
    @Cacheable(TRENDING_CACHE)
    public List<SongResponse> getTrending() {
        Sort sort = Sort.by(Sort.Direction.DESC, "playCount").and(Sort.by("title"));
        return songRepository.findAll(PageRequest.of(0, trendingSize, sort))
                .map(SongResponse::from)
                .getContent();
    }

    /** Loads many songs in one query and keeps the order of the given IDs. Unknown IDs are skipped. */
    public List<SongResponse> getSongsByIds(List<String> ids) {
        if (ids == null || ids.isEmpty()) {
            return List.of();
        }
        Map<String, Song> byId = songRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(Song::getId, Function.identity()));
        return ids.stream().map(byId::get).filter(Objects::nonNull).map(SongResponse::from).toList();
    }

    public List<SongResponse> getSongsByArtist(String artistName) {
        return songRepository.findByArtistContainingIgnoreCase(artistName).stream()
                .map(SongResponse::from).toList();
    }

    public List<SongResponse> search(String rawQuery) {
        String q = cleanQuery(rawQuery);
        if (q.isEmpty()) {
            return List.of();
        }
        return songRepository.findByTitleContainingIgnoreCaseOrArtistContainingIgnoreCase(q, q).stream()
                .map(SongResponse::from).toList();
    }

    /** Atomic "+1" in the database, so two plays at the same time are both counted. */
    public void incrementPlayCount(String songId) {
        mongoTemplate.updateFirst(query(where("id").is(songId)), new Update().inc("playCount", 1), Song.class);
    }

    static String cleanQuery(String rawQuery) {
        if (rawQuery == null) {
            return "";
        }
        String q = rawQuery.trim();
        return q.length() > MAX_QUERY_LENGTH ? q.substring(0, MAX_QUERY_LENGTH) : q;
    }
}
