package com.project.skill_connect.controllers;

import java.util.List;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.validation.annotation.Validated;
import org.springframework.web.bind.annotation.*;

import com.project.skill_connect.dto.FreelancerInvitationRequest;
import com.project.skill_connect.dto.FreelancerInvitationResponse;
import com.project.skill_connect.dto.UpdateFreelancerInvitationStatusRequest;
import com.project.skill_connect.services.FreelancerInvitationService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/freelancer-invitations")
@Validated
public class FreelancerInvitationController {

    private final FreelancerInvitationService invitationService;

    public FreelancerInvitationController(
            FreelancerInvitationService invitationService) {
        this.invitationService = invitationService;
    }

    // Recruiter or client sends an invitation/work request
    @PostMapping("/{freelancerId}")
    @PreAuthorize("hasAnyRole('RECRUITER', 'CLIENT')")
    public ResponseEntity<FreelancerInvitationResponse> sendInvitation(
            @PathVariable Long freelancerId,
            @Valid @RequestBody FreelancerInvitationRequest request) {

        return ResponseEntity.status(HttpStatus.CREATED)
                .body(invitationService.sendInvitation(
                        freelancerId, request));
    }

    // Freelancer views received invitations
    @GetMapping("/received")
    @PreAuthorize("hasRole('FREELANCER')")
    public ResponseEntity<List<FreelancerInvitationResponse>>
            getReceivedInvitations() {

        return ResponseEntity.ok(
                invitationService.getReceivedInvitations());
    }

    // Recruiter or client views sent invitations
    @GetMapping("/sent")
    @PreAuthorize("hasAnyRole('RECRUITER', 'CLIENT')")
    public ResponseEntity<List<FreelancerInvitationResponse>>
            getSentInvitations() {

        return ResponseEntity.ok(
                invitationService.getSentInvitations());
    }

    // Freelancer accepts or rejects an invitation
    @PatchMapping("/{invitationId}/status")
    @PreAuthorize("hasRole('FREELANCER')")
    public ResponseEntity<FreelancerInvitationResponse>
            updateInvitationStatus(
                    @PathVariable Long invitationId,
                    @Valid @RequestBody
                    UpdateFreelancerInvitationStatusRequest request) {

        return ResponseEntity.ok(
                invitationService.updateInvitationStatus(
                        invitationId,
                        request.getStatus()));
    }
}
