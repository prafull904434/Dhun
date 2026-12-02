package com.dhun.service;

import com.dhun.dto.AuthResponse;
import com.dhun.dto.LoginRequest;
import com.dhun.dto.SignupRequest;
import com.dhun.dto.UserResponse;
import com.dhun.exception.ConflictException;
import com.dhun.model.User;
import com.dhun.repository.UserRepository;
import com.dhun.security.JwtUtil;
import org.springframework.dao.DuplicateKeyException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.Instant;
import java.util.Locale;

@Service
public class AuthService {

    private static final String DUPLICATE_EMAIL = "An account with this email already exists";

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;

    public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtUtil jwtUtil) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtUtil = jwtUtil;
    }

    /** Check email is free -> hash password with BCrypt -> save -> log the user in. */
    public AuthResponse signup(SignupRequest request) {
        String email = normalizeEmail(request.email());
        if (userRepository.existsByEmail(email)) {
            throw new ConflictException(DUPLICATE_EMAIL);
        }

        User user = new User();
        user.setName(request.name().trim());
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(request.password()));
        user.setCreatedAt(Instant.now());
        user.setRole(User.Role.USER); // every new account is a normal user; admins are set in the database

        try {
            user = userRepository.save(user);
        } catch (DuplicateKeyException e) {
            // Two signups with the same email at the same moment: the unique index stops the second one.
            throw new ConflictException(DUPLICATE_EMAIL);
        }
        return toAuthResponse(user);
    }

    /** Find user by email -> compare the password with the stored hash -> return a signed JWT. */
    public AuthResponse login(LoginRequest request) {
        User user = userRepository.findByEmail(normalizeEmail(request.email()))
                .filter(u -> passwordEncoder.matches(request.password(), u.getPassword()))
                // Same message for "no such email" and "wrong password", so emails can't be guessed.
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));
        return toAuthResponse(user);
    }

    private AuthResponse toAuthResponse(User user) {
        String token = jwtUtil.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, UserResponse.from(user));
    }

    private static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }
}
