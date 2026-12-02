package com.dhun.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record MemoryRequest(
        @NotBlank(message = "Write something to save a memory")
        @Size(max = 500, message = "A memory can be at most 500 characters")
        String text
) {
}
