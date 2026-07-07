package edu.fudan.ca.dto;

public record TestSubmissionResponse(boolean passed, String message, String source) {
}
