package com.project.skill_connect.controllers;

import java.security.Principal;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import com.project.skill_connect.dto.JobMatchResponse;
import com.project.skill_connect.services.GeminiService;
import com.project.skill_connect.services.JobMatchService;

@RestController
@RequestMapping("/api/ai")
public class AiController {

    private final GeminiService geminiService;
    private final JobMatchService jobMatchService;

    public AiController(
            GeminiService geminiService,
            JobMatchService jobMatchService) {

        this.geminiService = geminiService;
        this.jobMatchService = jobMatchService;
    }

    @PostMapping("/test")
    public ResponseEntity<Map<String, String>> testGemini(
            @RequestBody Map<String, String> request) {

        String prompt = request.get("prompt");

        if (prompt == null || prompt.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(Map.of("error", "Prompt cannot be empty"));
        }

        String response = geminiService.generateResponse(prompt);

        return ResponseEntity.ok(Map.of("response", response));
    }

    @GetMapping("/job-match/{jobId}")
    public ResponseEntity<JobMatchResponse> analyzeJobMatch(
            @PathVariable Long jobId,
            Principal principal) {

        JobMatchResponse response = jobMatchService.analyzeJobMatch(
                principal.getName(),
                jobId
        );

        return ResponseEntity.ok(response);
    }
}