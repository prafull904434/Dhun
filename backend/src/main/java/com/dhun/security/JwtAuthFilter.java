package com.dhun.security;

import com.dhun.dto.ErrorResponse;
import com.dhun.model.User;
import com.dhun.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.dao.DataAccessException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.authentication.WebAuthenticationDetailsSource;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.util.List;
import java.util.Optional;

/**
 * Runs once per request:
 * 1. Checks the "Authorization: Bearer <token>" header (signature + expiry).
 * 2. Reads the user's role from MongoDB - the database is the source of truth for who is an admin,
 *    so making someone admin (or taking it away) in the database works on their very next request.
 * 3. Puts the user ID and ROLE_USER / ROLE_ADMIN into the SecurityContext.
 *
 * No valid token, or the user no longer exists -> the request continues unauthenticated,
 * and Spring Security answers 401 for protected endpoints.
 */
@Component
public class JwtAuthFilter extends OncePerRequestFilter {

    private static final String BEARER_PREFIX = "Bearer ";

    private final JwtUtil jwtUtil;
    private final UserRepository userRepository;
    private final ObjectMapper objectMapper;

    public JwtAuthFilter(JwtUtil jwtUtil, UserRepository userRepository, ObjectMapper objectMapper) {
        this.jwtUtil = jwtUtil;
        this.userRepository = userRepository;
        this.objectMapper = objectMapper;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);

        if (header != null && header.startsWith(BEARER_PREFIX)
                && SecurityContextHolder.getContext().getAuthentication() == null) {
            Optional<String> userId = jwtUtil.validateAndGetUserId(header.substring(BEARER_PREFIX.length()));
            if (userId.isPresent()) {
                Optional<UserRepository.RoleOnly> user;
                try {
                    user = userRepository.findRoleById(userId.get());
                } catch (DataAccessException e) {
                    // Filters run before controllers, so GlobalExceptionHandler can't catch this one.
                    writeError(response, HttpServletResponse.SC_SERVICE_UNAVAILABLE,
                            "Database is not available right now. Please try again later.");
                    return;
                }
                user.ifPresent(u -> authenticate(request, userId.get(), u.getRole()));
            }
        }

        chain.doFilter(request, response);
    }

    private void authenticate(HttpServletRequest request, String userId, String role) {
        String safeRole = User.Role.ADMIN.equals(role) ? User.Role.ADMIN : User.Role.USER;
        var authorities = List.of(new SimpleGrantedAuthority("ROLE_" + safeRole));
        var authentication = new UsernamePasswordAuthenticationToken(userId, null, authorities);
        authentication.setDetails(new WebAuthenticationDetailsSource().buildDetails(request));
        SecurityContextHolder.getContext().setAuthentication(authentication);
    }

    private void writeError(HttpServletResponse response, int status, String message) throws IOException {
        response.setStatus(status);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        objectMapper.writeValue(response.getOutputStream(), new ErrorResponse(status, message));
    }
}
