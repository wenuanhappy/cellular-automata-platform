package edu.fudan.ca.dto;

import jakarta.validation.constraints.NotBlank;

public record ProgressRequest(@NotBlank String username, @NotBlank String lessonId, boolean completed) {
}
