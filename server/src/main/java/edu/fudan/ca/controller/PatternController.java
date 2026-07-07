package edu.fudan.ca.controller;

import edu.fudan.ca.dto.PatternRequest;
import edu.fudan.ca.dto.PatternResponse;
import edu.fudan.ca.service.PatternService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/patterns")
public class PatternController {
    private final PatternService patternService;

    public PatternController(PatternService patternService) {
        this.patternService = patternService;
    }

    @GetMapping
    public List<PatternResponse> list(@RequestParam(defaultValue = "demo") String username) {
        return patternService.findByUsername(username);
    }

    @PostMapping
    public PatternResponse create(@Valid @RequestBody PatternRequest request) {
        return patternService.create(request);
    }

    @PutMapping("/{id}")
    public PatternResponse update(@PathVariable Long id, @Valid @RequestBody PatternRequest request) {
        return patternService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public void delete(@PathVariable Long id, @RequestParam(defaultValue = "demo") String username) {
        patternService.delete(id, username);
    }
}
