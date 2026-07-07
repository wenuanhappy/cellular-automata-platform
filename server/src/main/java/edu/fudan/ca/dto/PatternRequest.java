package edu.fudan.ca.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record PatternRequest(
    @NotBlank String title,
    @NotBlank String username,
    @NotBlank String modelKey,
    @NotBlank String ruleConfig,
    @NotEmpty List<List<Integer>> cells,
    int generation
) {
}
