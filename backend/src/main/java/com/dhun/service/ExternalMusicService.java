package com.dhun.service;

import com.dhun.dto.SongResponse;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.Collections;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.Optional;

/**
 * Searches the public iTunes Search API (free, no API key) for songs that are not in Dhun.
 * Results are 30-second previews. The call goes through our backend, not the browser, so we can
 * set timeouts, cache results and keep the frontend talking to one API only.
 */
@Service
public class ExternalMusicService {

    private static final Logger log = LoggerFactory.getLogger(ExternalMusicService.class);
    private static final int CACHE_SIZE = 200;
    private static final long CACHE_TTL_MS = 15 * 60 * 1000;

    private final RestClient restClient;
    private final ObjectMapper objectMapper;
    private final String country;
    private final int limit;

    private record CachedResult(List<SongResponse> songs, long time) {
    }

    /** Small LRU cache: repeated searches don't hit iTunes again (it allows ~20 calls per minute). */
    private final Map<String, CachedResult> cache = Collections.synchronizedMap(
            new LinkedHashMap<>(16, 0.75f, true) {
                @Override
                protected boolean removeEldestEntry(Map.Entry<String, CachedResult> eldest) {
                    return size() > CACHE_SIZE;
                }
            });

    public ExternalMusicService(ObjectMapper objectMapper,
                                @Value("${dhun.external.base-url}") String baseUrl,
                                @Value("${dhun.external.country}") String country,
                                @Value("${dhun.external.limit}") int limit) {
        SimpleClientHttpRequestFactory factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(3000);
        factory.setReadTimeout(5000);
        this.restClient = RestClient.builder().baseUrl(baseUrl).requestFactory(factory).build();
        this.objectMapper = objectMapper;
        this.country = country;
        this.limit = limit;
    }

    /** Returns empty if the API could not be reached (the caller shows Dhun results only). */
    public Optional<List<SongResponse>> search(String query) {
        String key = query.toLowerCase(Locale.ROOT);
        CachedResult cached = cache.get(key);
        if (cached != null && System.currentTimeMillis() - cached.time() < CACHE_TTL_MS) {
            return Optional.of(cached.songs());
        }

        try {
            // iTunes answers with Content-Type "text/javascript", so read the body as text and parse it ourselves.
            String body = restClient.get()
                    .uri(uri -> uri.path("/search")
                            .queryParam("term", query)
                            .queryParam("media", "music")
                            .queryParam("entity", "song")
                            .queryParam("country", country)
                            .queryParam("limit", limit)
                            .build())
                    .retrieve()
                    .body(String.class);
            List<SongResponse> songs = parse(body);
            cache.put(key, new CachedResult(songs, System.currentTimeMillis()));
            return Optional.of(songs);
        } catch (Exception e) {
            log.warn("External music search failed for '{}': {}", query, e.getMessage());
            return Optional.empty();
        }
    }

    private List<SongResponse> parse(String body) throws Exception {
        List<SongResponse> songs = new ArrayList<>();
        JsonNode results = objectMapper.readTree(body == null ? "{}" : body).path("results");
        for (JsonNode r : results) {
            String previewUrl = r.path("previewUrl").asText("");
            if (!"song".equals(r.path("kind").asText()) || previewUrl.isEmpty()) {
                continue; // only songs that have a playable preview
            }
            // iTunes gives a 100x100 cover; the same URL works with a bigger size.
            String cover = r.path("artworkUrl100").asText("").replace("100x100bb", "600x600bb");
            songs.add(new SongResponse(
                    "itunes-" + r.path("trackId").asText(),
                    r.path("trackName").asText(),
                    r.path("artistName").asText(),
                    r.path("collectionName").asText(null),
                    30,
                    previewUrl,
                    cover.isEmpty() ? null : cover,
                    true));
        }
        return songs;
    }
}
