package com.project.skill_connect.dto;

import java.time.LocalDateTime;

import com.project.skill_connect.entities.FreelancerInvitation;
import com.project.skill_connect.entities.FreelancerInvitationStatus;
import com.project.skill_connect.entities.FreelancerInvitationType;

public class FreelancerInvitationResponse {

    private Long id;
    private Long senderId;
    private String senderName;
    private String senderEmail;

    private Long freelancerId;
    private String freelancerName;
    private String freelancerEmail;

    private FreelancerInvitationType type;
    private String title;
    private String message;

    private FreelancerInvitationStatus status;

    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;

    public FreelancerInvitationResponse(FreelancerInvitation invitation) {

        this.id = invitation.getId();

        this.senderId = invitation.getSender().getId();
        this.senderName = invitation.getSender().getName();
        this.senderEmail = invitation.getSender().getEmail();

        this.freelancerId = invitation.getFreelancer().getId();
        this.freelancerName = invitation.getFreelancer().getName();
        this.freelancerEmail = invitation.getFreelancer().getEmail();

        this.type = invitation.getType();
        this.title = invitation.getTitle();
        this.message = invitation.getMessage();

        this.status = invitation.getStatus();

        this.createdAt = invitation.getCreatedAt();
        this.updatedAt = invitation.getUpdatedAt();
    }

    public Long getId() {
        return id;
    }

    public Long getSenderId() {
        return senderId;
    }

    public String getSenderName() {
        return senderName;
    }

    public String getSenderEmail() {
        return senderEmail;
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

    public FreelancerInvitationType getType() {
        return type;
    }

    public String getTitle() {
        return title;
    }

    public String getMessage() {
        return message;
    }

    public FreelancerInvitationStatus getStatus() {
        return status;
    }

    public LocalDateTime getCreatedAt() {
        return createdAt;
    }

    public LocalDateTime getUpdatedAt() {
        return updatedAt;
    }
}