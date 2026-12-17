package com.project.skill_connect.services;

import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import com.project.skill_connect.dto.JobMatchResponse;
import com.project.skill_connect.entities.Job;
import com.project.skill_connect.entities.JobStatus;
import com.project.skill_connect.entities.Role;
import com.project.skill_connect.entities.User;
import com.project.skill_connect.exceptions.ResourceNotFoundException;
import com.project.skill_connect.repositories.JobRepository;

import java.util.Arrays;
import java.util.Locale;
import java.util.regex.Pattern;

@Service
public class JobMatchService {

    private final UserService userService;
    private final JobRepository jobRepository;
    private final GeminiService geminiService;
    private final ObjectMapper objectMapper;

    public JobMatchService(
            UserService userService,
            JobRepository jobRepository,
            GeminiService geminiService,
            ObjectMapper objectMapper) {

        this.userService = userService;
        this.jobRepository = jobRepository;
        this.geminiService = geminiService;
        this.objectMapper = objectMapper;
    }

    public JobMatchResponse analyzeJobMatch(String email, Long jobId) {

        User freelancer = userService.findByEmail(email);

        if (freelancer.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can analyze job matches");
        }

        Job job = jobRepository.findById(jobId)
                .filter(j -> j.getStatus() == JobStatus.APPROVED)
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Approved job not found with ID: " + jobId));

        String freelancerSkills = freelancer.getSkills() == null
                ? ""
                : freelancer.getSkills();

        String freelancerBio = freelancer.getBio() == null
                ? ""
                : freelancer.getBio();

        if (freelancerSkills.isBlank()) {
            throw new IllegalArgumentException(
                    "Please add your skills to your profile before analyzing jobs");
        }

        int matchPercentage = calculateMatchPercentage(
                freelancerSkills,
                job.getDescription()
        );

        String aiResponse = geminiService.generateJobMatchAnalysis(
                freelancerSkills,
                freelancerBio,
                job.getTitle(),
                job.getDescription(),
                matchPercentage
        );

        try {
            if (aiResponse == null || aiResponse.isBlank()) {
            throw new RuntimeException(
                    "Gemini returned an empty response. Please try again.");
        }

        String cleanedResponse = aiResponse
                .replaceAll("(?s)^\\s*```(?:json)?\\s*", "")
                .replaceAll("\\s*```\\s*$", "")
                .trim();

        if (cleanedResponse.isBlank()) {
            throw new RuntimeException(
                    "Gemini returned an empty JSON response.");
        }

        JsonNode json = objectMapper.readTree(cleanedResponse);

        if (!json.isObject()) {
            throw new RuntimeException(
                    "Gemini returned an invalid JSON structure.");
        }

            return new JobMatchResponse(
                    job.getId(),
                    job.getTitle(),
                    matchPercentage,
                    readStringList(json, "matchingSkills"),
                    readStringList(json, "missingSkills"),
                    json.path("matchExplanation").asText("No explanation available"),
                    readStringList(json, "recommendations")
            );

        } catch (Exception e) {
            throw new RuntimeException(
                    "Failed to process AI job match response", e);
        }
    }

   private int calculateMatchPercentage(
            String freelancerSkills,
            String jobDescription) {

        List<String> skills = Arrays.stream(
                        freelancerSkills.split("[,;\\n]")
                )
                .map(skill -> skill.trim().toLowerCase(Locale.ROOT))
                .filter(skill -> !skill.isBlank())
                .distinct()
                .toList();

        String description = jobDescription.toLowerCase(Locale.ROOT);

        if (skills.isEmpty()) {
            return 0;
        }

        long matchedSkills = skills.stream()
                .filter(skill -> containsSkill(description, skill))
                .count();

        return (int) Math.round(
                (matchedSkills * 100.0) / skills.size()
        );
    }

    private boolean containsSkill(String description, String skill) {

        String regex = "(?<![a-z0-9])"
                + Pattern.quote(skill)
                + "(?![a-z0-9])";

        return Pattern.compile(regex)
                .matcher(description)
                .find();
    }

    private List<String> readStringList(JsonNode json, String field) {

        JsonNode array = json.path(field);

        if (!array.isArray()) {
            return List.of();
        }

        return objectMapper.convertValue(
                array,
                objectMapper.getTypeFactory()
                        .constructCollectionType(List.class, String.class)
        );
    }
}