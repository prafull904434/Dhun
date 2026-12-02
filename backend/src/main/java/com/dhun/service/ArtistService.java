package com.dhun.service;

import com.dhun.dto.ArtistDetailResponse;
import com.dhun.dto.ArtistResponse;
import com.dhun.exception.ResourceNotFoundException;
import com.dhun.model.Artist;
import com.dhun.model.User;
import com.dhun.repository.ArtistRepository;
import org.springframework.data.domain.Sort;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.function.Function;
import java.util.stream.Collectors;

import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

@Service
public class ArtistService {

    private final ArtistRepository artistRepository;
    private final SongService songService;
    private final UserService userService;
    private final MongoTemplate mongoTemplate;

    public ArtistService(ArtistRepository artistRepository, SongService songService,
                         UserService userService, MongoTemplate mongoTemplate) {
        this.artistRepository = artistRepository;
        this.songService = songService;
        this.userService = userService;
        this.mongoTemplate = mongoTemplate;
    }

    public List<ArtistResponse> getAllArtists() {
        return artistRepository.findAll(Sort.by("name")).stream().map(ArtistResponse::from).toList();
    }

    public ArtistDetailResponse getArtist(String userId, String artistId) {
        Artist artist = findArtist(artistId);
        boolean favorite = userService.findUser(userId).getFavoriteArtistIds().contains(artistId);
        return new ArtistDetailResponse(artist.getId(), artist.getName(), artist.getImageUrl(), favorite,
                songService.getSongsByArtist(artist.getName()));
    }

    public List<ArtistResponse> search(String rawQuery) {
        String q = SongService.cleanQuery(rawQuery);
        if (q.isEmpty()) {
            return List.of();
        }
        return artistRepository.findByNameContainingIgnoreCase(q).stream().map(ArtistResponse::from).toList();
    }

    /** Newest favorite first. */
    public List<ArtistResponse> getFavoriteArtists(String userId) {
        List<String> ids = new ArrayList<>(userService.findUser(userId).getFavoriteArtistIds());
        Collections.reverse(ids);
        Map<String, Artist> byId = artistRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(Artist::getId, Function.identity()));
        return ids.stream().map(byId::get).filter(Objects::nonNull).map(ArtistResponse::from).toList();
    }

    public void addFavorite(String userId, String artistId) {
        findArtist(artistId);
        updateUser(userId, new Update().addToSet("favoriteArtistIds", artistId));
    }

    public void removeFavorite(String userId, String artistId) {
        updateUser(userId, new Update().pull("favoriteArtistIds", artistId));
    }

    private Artist findArtist(String artistId) {
        return artistRepository.findById(artistId)
                .orElseThrow(() -> new ResourceNotFoundException("Artist not found"));
    }

    private void updateUser(String userId, Update update) {
        long matched = mongoTemplate.updateFirst(query(where("id").is(userId)), update, User.class).getMatchedCount();
        if (matched == 0) {
            throw new ResourceNotFoundException("User not found");
        }
    }
}
