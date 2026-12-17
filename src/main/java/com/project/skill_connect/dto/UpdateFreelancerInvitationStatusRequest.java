package com.project.skill_connect.dto;

import com.project.skill_connect.entities.FreelancerInvitationStatus;

import jakarta.validation.constraints.NotNull;

public class UpdateFreelancerInvitationStatusRequest {

    @NotNull(message = "Invitation status is required")
    private FreelancerInvitationStatus status;

    public FreelancerInvitationStatus getStatus() {
        return status;
    }

    public void setStatus(FreelancerInvitationStatus status) {
        this.status = status;
    }
}