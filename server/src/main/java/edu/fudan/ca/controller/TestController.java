package edu.fudan.ca.controller;

import edu.fudan.ca.dto.TestSubmissionRequest;
import edu.fudan.ca.dto.TestSubmissionResponse;
import edu.fudan.ca.service.TestEvaluationService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/tests")
public class TestController {
    private final TestEvaluationService testEvaluationService;

    public TestController(TestEvaluationService testEvaluationService) {
        this.testEvaluationService = testEvaluationService;
    }

    @PostMapping("/{id}/submit")
    public TestSubmissionResponse submit(@PathVariable String id, @Valid @RequestBody TestSubmissionRequest request) {
        return testEvaluationService.evaluateAndRecord(id, request);
    }
}
