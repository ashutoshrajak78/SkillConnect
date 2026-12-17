package com.project.skill_connect.services;

import java.util.List;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.skill_connect.dto.FreelancerInvitationRequest;
import com.project.skill_connect.dto.FreelancerInvitationResponse;
import com.project.skill_connect.entities.FreelancerInvitation;
import com.project.skill_connect.entities.FreelancerInvitationStatus;
import com.project.skill_connect.entities.FreelancerInvitationType;
import com.project.skill_connect.entities.NotificationType;
import com.project.skill_connect.entities.Role;
import com.project.skill_connect.entities.User;
import com.project.skill_connect.exceptions.ResourceNotFoundException;
import com.project.skill_connect.repositories.FreelancerInvitationRepository;
import com.project.skill_connect.repositories.UserRepository;

@Service
public class FreelancerInvitationService {

    private final FreelancerInvitationRepository invitationRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public FreelancerInvitationService(
            FreelancerInvitationRepository invitationRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.invitationRepository = invitationRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    private User getCurrentUser() {

        String email = SecurityContextHolder.getContext()
                .getAuthentication().getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "User not found"));
    }

    // Recruiter or client sends an invitation/work request
    @Transactional
    public FreelancerInvitationResponse sendInvitation(
            Long freelancerId,
            FreelancerInvitationRequest request) {

        User sender = getCurrentUser();

        FreelancerInvitationType type;

        if (sender.getRole() == Role.RECRUITER) {
            type = FreelancerInvitationType.RECRUITER_INVITATION;
        } else if (sender.getRole() == Role.CLIENT) {
            type = FreelancerInvitationType.CLIENT_WORK_REQUEST;
        } else {
            throw new AccessDeniedException(
                    "Only recruiters and clients can send invitations");
        }

        User freelancer = userRepository.findById(freelancerId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Freelancer not found"));

        if (freelancer.getRole() != Role.FREELANCER
                || !freelancer.isActive()) {
            throw new ResourceNotFoundException(
                    "Active freelancer not found");
        }

        boolean alreadyPending = invitationRepository
                .existsBySenderIdAndFreelancerIdAndStatus(
                        sender.getId(),
                        freelancer.getId(),
                        FreelancerInvitationStatus.PENDING);

        if (alreadyPending) {
            throw new IllegalArgumentException(
                    "You already have a pending invitation for this freelancer");
        }

        FreelancerInvitation invitation = new FreelancerInvitation();

        invitation.setSender(sender);
        invitation.setFreelancer(freelancer);
        invitation.setType(type);
        invitation.setTitle(request.getTitle().trim());
        invitation.setMessage(request.getMessage().trim());

        FreelancerInvitation savedInvitation =
                invitationRepository.save(invitation);

        NotificationType notificationType =
                type == FreelancerInvitationType.RECRUITER_INVITATION
                        ? NotificationType.NEW_FREELANCER_INVITATION
                        : NotificationType.NEW_WORK_REQUEST;

        String notificationMessage =
                sender.getName() + " sent you a "
                        + (type == FreelancerInvitationType.RECRUITER_INVITATION
                                ? "work invitation"
                                : "work request")
                        + ": " + request.getTitle();

        notificationService.createNotification(
                freelancer,
                notificationMessage,
                notificationType);

        return new FreelancerInvitationResponse(savedInvitation);
    }

    // Freelancer views received invitations
    @Transactional(readOnly = true)
    public List<FreelancerInvitationResponse> getReceivedInvitations() {

        User freelancer = getCurrentUser();

        if (freelancer.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can view received invitations");
        }

        return invitationRepository
                .findByFreelancerIdOrderByCreatedAtDesc(freelancer.getId())
                .stream()
                .map(FreelancerInvitationResponse::new)
                .toList();
    }

    // Recruiter or client views invitations they sent
    @Transactional(readOnly = true)
    public List<FreelancerInvitationResponse> getSentInvitations() {

        User sender = getCurrentUser();

        if (sender.getRole() != Role.RECRUITER
                && sender.getRole() != Role.CLIENT) {
            throw new AccessDeniedException(
                    "Only recruiters and clients can view sent invitations");
        }

        return invitationRepository
                .findBySenderIdOrderByCreatedAtDesc(sender.getId())
                .stream()
                .map(FreelancerInvitationResponse::new)
                .toList();
    }

    // Freelancer accepts or rejects an invitation
    @Transactional
    public FreelancerInvitationResponse updateInvitationStatus(
            Long invitationId,
            FreelancerInvitationStatus newStatus) {

        User freelancer = getCurrentUser();

        if (freelancer.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can respond to invitations");
        }

        if (newStatus == null
                || newStatus == FreelancerInvitationStatus.PENDING) {
            throw new IllegalArgumentException(
                    "Status must be ACCEPTED or REJECTED");
        }

        FreelancerInvitation invitation = invitationRepository
                .findByIdAndFreelancerId(
                        invitationId, freelancer.getId())
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Invitation not found"));

        if (invitation.getStatus() != FreelancerInvitationStatus.PENDING) {
            throw new IllegalArgumentException(
                    "This invitation has already been processed");
        }

        invitation.setStatus(newStatus);

        FreelancerInvitation savedInvitation =
                invitationRepository.save(invitation);

        NotificationType notificationType =
                newStatus == FreelancerInvitationStatus.ACCEPTED
                        ? NotificationType.FREELANCER_INVITATION_ACCEPTED
                        : NotificationType.FREELANCER_INVITATION_REJECTED;

        String notificationMessage =
                freelancer.getName()
                        + (newStatus == FreelancerInvitationStatus.ACCEPTED
                                ? " accepted your invitation: "
                                : " rejected your invitation: ")
                        + invitation.getTitle();

        notificationService.createNotification(
                invitation.getSender(),
                notificationMessage,
                notificationType);

        return new FreelancerInvitationResponse(savedInvitation);
    }
}