package com.dhun.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record PlaylistRequest(
        @NotBlank(message = "Playlist name is required")
        @Size(max = 60, message = "Playlist name must be at most 60 characters")
        String name
) {
}
