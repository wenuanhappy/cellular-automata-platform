package edu.fudan.ca.controller;

import edu.fudan.ca.dto.ProgressRequest;
import edu.fudan.ca.dto.ProgressResponse;
import edu.fudan.ca.service.ProgressService;
import jakarta.validation.Valid;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/progress")
public class ProgressController {
    private final ProgressService progressService;

    public ProgressController(ProgressService progressService) {
        this.progressService = progressService;
    }

    @GetMapping
    public List<ProgressResponse> list(@RequestParam(defaultValue = "demo") String username) {
        return progressService.findByUsername(username);
    }

    @PostMapping
    public ProgressResponse save(@Valid @RequestBody ProgressRequest request) {
        return progressService.save(request);
    }
}
