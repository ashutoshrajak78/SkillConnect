package com.project.skill_connect.dto;

import com.project.skill_connect.entities.ProjectProposalStatus;

import jakarta.validation.constraints.NotNull;

public class UpdateProjectProposalStatusRequest {

    @NotNull(message = "Proposal status is required")
    private ProjectProposalStatus status;

    public ProjectProposalStatus getStatus() {
        return status;
    }

    public void setStatus(ProjectProposalStatus status) {
        this.status = status;
    }
}