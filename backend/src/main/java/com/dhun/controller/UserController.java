package com.dhun.controller;

import com.dhun.dto.SongResponse;
import com.dhun.dto.UserResponse;
import com.dhun.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/users")
public class UserController {

    private final UserService userService;

    public UserController(UserService userService) {
        this.userService = userService;
    }

    @GetMapping("/me")
    public ResponseEntity<UserResponse> me(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(userService.getMe(userId));
    }

    @GetMapping("/recent")
    public ResponseEntity<List<SongResponse>> recentlyPlayed(@AuthenticationPrincipal String userId) {
        return ResponseEntity.ok(userService.getRecentlyPlayed(userId));
    }

    @PostMapping("/recent/{songId}")
    public ResponseEntity<Void> addRecentlyPlayed(@AuthenticationPrincipal String userId,
                                                  @PathVariable String songId) {
        userService.addRecentlyPlayed(userId, songId);
        return ResponseEntity.noContent().build();
    }
}
