package edu.fudan.ca.dto;

import java.util.List;

public record ModelDto(String key, String name, String family, String summary, List<String> states, List<String> templates) {
}
