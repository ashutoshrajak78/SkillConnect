package com.project.skill_connect.dto;

import java.util.List;

public class JobMatchResponse {

    private Long jobId;
    private String jobTitle;
    private int matchPercentage;
    private List<String> matchingSkills;
    private List<String> missingSkills;
    private String matchExplanation;
    private List<String> recommendations;

    public JobMatchResponse() {
    }

    public JobMatchResponse(
            Long jobId,
            String jobTitle,
            int matchPercentage,
            List<String> matchingSkills,
            List<String> missingSkills,
            String matchExplanation,
            List<String> recommendations) {

        this.jobId = jobId;
        this.jobTitle = jobTitle;
        this.matchPercentage = matchPercentage;
        this.matchingSkills = matchingSkills;
        this.missingSkills = missingSkills;
        this.matchExplanation = matchExplanation;
        this.recommendations = recommendations;
    }

    public Long getJobId() {
        return jobId;
    }

    public void setJobId(Long jobId) {
        this.jobId = jobId;
    }

    public String getJobTitle() {
        return jobTitle;
    }

    public void setJobTitle(String jobTitle) {
        this.jobTitle = jobTitle;
    }

    public int getMatchPercentage() {
        return matchPercentage;
    }

    public void setMatchPercentage(int matchPercentage) {
        this.matchPercentage = matchPercentage;
    }

    public List<String> getMatchingSkills() {
        return matchingSkills;
    }

    public void setMatchingSkills(List<String> matchingSkills) {
        this.matchingSkills = matchingSkills;
    }

    public List<String> getMissingSkills() {
        return missingSkills;
    }

    public void setMissingSkills(List<String> missingSkills) {
        this.missingSkills = missingSkills;
    }

    public String getMatchExplanation() {
        return matchExplanation;
    }

    public void setMatchExplanation(String matchExplanation) {
        this.matchExplanation = matchExplanation;
    }

    public List<String> getRecommendations() {
        return recommendations;
    }

    public void setRecommendations(List<String> recommendations) {
        this.recommendations = recommendations;
    }
}