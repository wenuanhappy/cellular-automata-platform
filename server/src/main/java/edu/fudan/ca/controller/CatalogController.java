package edu.fudan.ca.controller;

import edu.fudan.ca.dto.LessonDto;
import edu.fudan.ca.dto.ModelDto;
import edu.fudan.ca.dto.TestScenarioDto;
import edu.fudan.ca.service.CatalogService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class CatalogController {
    private final CatalogService catalogService;

    public CatalogController(CatalogService catalogService) {
        this.catalogService = catalogService;
    }

    @GetMapping("/models")
    public List<ModelDto> models() {
        return catalogService.models();
    }

    @GetMapping("/lessons")
    public List<LessonDto> lessons() {
        return catalogService.lessons();
    }

    @GetMapping("/tests")
    public List<TestScenarioDto> tests() {
        return catalogService.tests();
    }
}
