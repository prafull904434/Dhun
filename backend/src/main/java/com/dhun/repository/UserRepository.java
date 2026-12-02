package com.dhun.repository;

import com.dhun.model.User;
import org.springframework.data.mongodb.repository.MongoRepository;

import java.util.Optional;

public interface UserRepository extends MongoRepository<User, String> {

    Optional<User> findByEmail(String email);

    boolean existsByEmail(String email);

    /** Only the "role" field is loaded (a MongoDB projection) - used on every request by JwtAuthFilter. */
    Optional<RoleOnly> findRoleById(String id);

    interface RoleOnly {
        String getRole();
    }
}
