package edu.fudan.ca.service;

import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import edu.fudan.ca.dto.PatternRequest;
import edu.fudan.ca.dto.PatternResponse;
import edu.fudan.ca.mapper.PatternMapper;
import edu.fudan.ca.model.SavedPatternEntity;
import java.io.IOException;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PatternService {
    private static final TypeReference<List<List<Integer>>> CELLS_TYPE = new TypeReference<>() {
    };

    private final PatternMapper patternMapper;
    private final UserService userService;
    private final ObjectMapper objectMapper;

    public PatternService(PatternMapper patternMapper, UserService userService, ObjectMapper objectMapper) {
        this.patternMapper = patternMapper;
        this.userService = userService;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public PatternResponse create(PatternRequest request) {
        String username = userService.normalize(request.username());
        userService.ensureUser(username);
        SavedPatternEntity entity = new SavedPatternEntity();
        entity.setUsername(username);
        entity.setTitle(request.title());
        entity.setModelKey(request.modelKey());
        entity.setRuleConfig(request.ruleConfig());
        entity.setGeneration(request.generation());
        entity.setCellsJson(writeCells(request.cells()));
        patternMapper.insert(entity);
        return toResponse(patternMapper.findById(entity.getId()));
    }

    public List<PatternResponse> findByUsername(String username) {
        return patternMapper.findByUsername(userService.normalize(username), 12).stream()
            .map(this::toResponse)
            .toList();
    }

    @Transactional
    public PatternResponse update(Long id, PatternRequest request) {
        String username = userService.normalize(request.username());
        userService.ensureUser(username);
        SavedPatternEntity entity = new SavedPatternEntity();
        entity.setId(id);
        entity.setUsername(username);
        entity.setTitle(request.title());
        entity.setModelKey(request.modelKey());
        entity.setRuleConfig(request.ruleConfig());
        entity.setGeneration(request.generation());
        entity.setCellsJson(writeCells(request.cells()));
        int updated = patternMapper.update(entity);
        if (updated == 0) {
            throw new IllegalArgumentException("pattern not found or username mismatch");
        }
        return toResponse(patternMapper.findById(id));
    }

    @Transactional
    public void delete(Long id, String username) {
        patternMapper.delete(id, userService.normalize(username));
    }

    private PatternResponse toResponse(SavedPatternEntity entity) {
        return new PatternResponse(
            entity.getId(),
            entity.getTitle(),
            entity.getUsername(),
            entity.getModelKey(),
            entity.getRuleConfig(),
            readCells(entity.getCellsJson()),
            entity.getGeneration(),
            entity.getCreatedAt(),
            entity.getUpdatedAt()
        );
    }

    private String writeCells(List<List<Integer>> cells) {
        try {
            return objectMapper.writeValueAsString(cells);
        } catch (IOException e) {
            throw new IllegalArgumentException("cannot serialize cells", e);
        }
    }

    private List<List<Integer>> readCells(String cellsJson) {
        try {
            return objectMapper.readValue(cellsJson, CELLS_TYPE);
        } catch (IOException e) {
            throw new IllegalArgumentException("cannot parse cells", e);
        }
    }
}
