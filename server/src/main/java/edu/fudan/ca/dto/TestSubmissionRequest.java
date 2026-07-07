package edu.fudan.ca.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import java.util.List;

public record TestSubmissionRequest(
    @NotBlank String username,
    @NotBlank String modelKey,
    int generation,
    @NotEmpty List<List<Integer>> cells,
    AntDto ant
) {
}
