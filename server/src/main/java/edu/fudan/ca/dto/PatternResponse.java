package edu.fudan.ca.dto;

import java.time.LocalDateTime;
import java.util.List;

public record PatternResponse(
    Long id,
    String title,
    String username,
    String modelKey,
    String ruleConfig,
    List<List<Integer>> cells,
    int generation,
    LocalDateTime createdAt,
    LocalDateTime updatedAt
) {
}
