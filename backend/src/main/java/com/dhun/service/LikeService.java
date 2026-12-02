package com.dhun.service;

import com.dhun.dto.SongResponse;
import com.dhun.exception.ResourceNotFoundException;
import com.dhun.model.User;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.Collections;
import java.util.List;

import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

@Service
public class LikeService {

    private final UserService userService;
    private final SongService songService;
    private final MongoTemplate mongoTemplate;

    public LikeService(UserService userService, SongService songService, MongoTemplate mongoTemplate) {
        this.userService = userService;
        this.songService = songService;
        this.mongoTemplate = mongoTemplate;
    }

    /** $addToSet: adds the ID only if it is not already there, in one atomic step. */
    public void likeSong(String userId, String songId) {
        songService.ensureExists(songId);
        long matched = mongoTemplate.updateFirst(query(where("id").is(userId)),
                new Update().addToSet("likedSongIds", songId), User.class).getMatchedCount();
        if (matched == 0) {
            throw new ResourceNotFoundException("User not found");
        }
    }

    public void unlikeSong(String userId, String songId) {
        long matched = mongoTemplate.updateFirst(query(where("id").is(userId)),
                new Update().pull("likedSongIds", songId), User.class).getMatchedCount();
        if (matched == 0) {
            throw new ResourceNotFoundException("User not found");
        }
    }

    /** Newest like first. */
    public List<SongResponse> getLikedSongs(String userId) {
        List<String> ids = new ArrayList<>(userService.findUser(userId).getLikedSongIds());
        Collections.reverse(ids);
        return songService.getSongsByIds(ids);
    }
}
