package com.dhun.service;

import com.dhun.dto.SongResponse;
import com.dhun.dto.UserResponse;
import com.dhun.exception.ResourceNotFoundException;
import com.dhun.model.User;
import com.dhun.repository.UserRepository;
import org.springframework.data.mongodb.core.MongoTemplate;
import org.springframework.data.mongodb.core.query.Query;
import org.springframework.data.mongodb.core.query.Update;
import org.springframework.stereotype.Service;

import java.util.List;

import static org.springframework.data.mongodb.core.query.Criteria.where;
import static org.springframework.data.mongodb.core.query.Query.query;

@Service
public class UserService {

    private static final int RECENTLY_PLAYED_LIMIT = 20;

    private final UserRepository userRepository;
    private final SongService songService;
    private final MongoTemplate mongoTemplate;

    public UserService(UserRepository userRepository, SongService songService, MongoTemplate mongoTemplate) {
        this.userRepository = userRepository;
        this.songService = songService;
        this.mongoTemplate = mongoTemplate;
    }

    public User findUser(String userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
    }

    public UserResponse getMe(String userId) {
        return UserResponse.from(findUser(userId));
    }

    /** Moves the song to the front of the user's recently played list (max 20, no duplicates). */
    public void addRecentlyPlayed(String userId, String songId) {
        songService.ensureExists(songId);
        Query byUser = query(where("id").is(userId));

        long matched = mongoTemplate.updateFirst(byUser, new Update().pull("recentlyPlayed", songId), User.class)
                .getMatchedCount();
        if (matched == 0) {
            throw new ResourceNotFoundException("User not found");
        }
        mongoTemplate.updateFirst(byUser,
                new Update().push("recentlyPlayed").atPosition(0).slice(RECENTLY_PLAYED_LIMIT).each(songId),
                User.class);

        songService.incrementPlayCount(songId);
    }

    public List<SongResponse> getRecentlyPlayed(String userId) {
        return songService.getSongsByIds(findUser(userId).getRecentlyPlayed());
    }
}
