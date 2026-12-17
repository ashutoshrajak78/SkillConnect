package com.project.skill_connect.dto;

import java.math.BigDecimal;
import java.time.LocalDateTime;

import com.project.skill_connect.entities.ProjectProposal;

public class ProjectProposalResponse {

    private Long id;
    private Long projectId;
    private String projectTitle;

    private Long freelancerId;
    private String freelancerName;
    private String freelancerEmail;

    private String coverLetter;
    private BigDecimal proposedBudget;

    private String status;
    private LocalDateTime submittedAt;

    public ProjectProposalResponse(ProjectProposal proposal) {

        this.id = proposal.getId();

        this.projectId = proposal.getProject().getId();
        this.projectTitle = proposal.getProject().getTitle();

        this.freelancerId = proposal.getFreelancer().getId();
        this.freelancerName = proposal.getFreelancer().getName();
        this.freelancerEmail = proposal.getFreelancer().getEmail();

        this.coverLetter = proposal.getCoverLetter();
        this.proposedBudget = proposal.getProposedBudget();

        this.status = proposal.getStatus().name();
        this.submittedAt = proposal.getSubmittedAt();
    }

    public Long getId() {
        return id;
    }

    public Long getProjectId() {
        return projectId;
    }

    public String getProjectTitle() {
        return projectTitle;
    }

    public Long getFreelancerId() {
        return freelancerId;
    }

    public String getFreelancerName() {
        return freelancerName;
    }

    public String getFreelancerEmail() {
        return freelancerEmail;
    }

    public String getCoverLetter() {
        return coverLetter;
    }

    public BigDecimal getProposedBudget() {
        return proposedBudget;
    }

    public String getStatus() {
        return status;
    }

    public LocalDateTime getSubmittedAt() {
        return submittedAt;
    }
}