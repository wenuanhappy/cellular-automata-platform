package edu.fudan.ca.dto;

import java.time.LocalDateTime;

public record ProgressResponse(Long id, String username, String lessonId, boolean completed, LocalDateTime updatedAt) {
}
