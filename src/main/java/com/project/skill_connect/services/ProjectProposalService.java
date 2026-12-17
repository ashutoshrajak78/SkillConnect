package com.project.skill_connect.services;

import java.util.List;
import java.util.Objects;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.skill_connect.dto.ProjectProposalResponse;
import com.project.skill_connect.entities.*;
import com.project.skill_connect.exceptions.DuplicateApplicationException;
import com.project.skill_connect.exceptions.ResourceNotFoundException;
import com.project.skill_connect.repositories.*;

@Service
public class ProjectProposalService {

    private final ProjectProposalRepository proposalRepository;
    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public ProjectProposalService(
            ProjectProposalRepository proposalRepository,
            ProjectRepository projectRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.proposalRepository = proposalRepository;
        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // Freelancer submits a proposal
    @Transactional
    public ProjectProposalResponse submitProposal(
            Long projectId,
            String coverLetter,
            java.math.BigDecimal proposedBudget,
            String freelancerEmail) {

        User freelancer = userRepository.findByEmail(freelancerEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Freelancer not found"));

        if (freelancer.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can submit proposals");
        }

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));

        if (project.getStatus() != ProjectStatus.OPEN) {
            throw new ResourceNotFoundException(
                    "This project is no longer accepting proposals");
        }

        if (proposalRepository.existsByFreelancerIdAndProjectId(
                freelancer.getId(), projectId)) {

            throw new DuplicateApplicationException(
                    "You have already submitted a proposal for this project");
        }

        ProjectProposal proposal = new ProjectProposal();

        proposal.setFreelancer(freelancer);
        proposal.setProject(project);
        proposal.setCoverLetter(coverLetter);
        proposal.setProposedBudget(proposedBudget);
        proposal.setStatus(ProjectProposalStatus.PENDING);

        ProjectProposal saved = proposalRepository.save(proposal);

        notificationService.createNotification(
                project.getClient(),
                freelancer.getName() + " submitted a proposal for your project: "
                        + project.getTitle(),
                NotificationType.NEW_PROJECT_PROPOSAL
        );

        return new ProjectProposalResponse(saved);
    }

    // Freelancer views their proposals
    @Transactional(readOnly = true)
    public List<ProjectProposalResponse> getMyProposals(
            String freelancerEmail) {

        User freelancer = userRepository.findByEmail(freelancerEmail)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Freelancer not found"));

        if (freelancer.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can view their proposals");
        }

        return proposalRepository.findByFreelancerId(freelancer.getId())
                .stream()
                .map(ProjectProposalResponse::new)
                .toList();
    }

    // Client views proposals for their project
    @Transactional(readOnly = true)
    public List<ProjectProposalResponse> getProjectProposals(
            Long projectId, String clientEmail) {

        Project project = projectRepository.findById(projectId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));

        if (!Objects.equals(
                project.getClient().getEmail(), clientEmail)) {

            throw new AccessDeniedException(
                    "You are not authorized to view these proposals");
        }

        return proposalRepository.findByProjectId(projectId)
                .stream()
                .map(ProjectProposalResponse::new)
                .toList();
    }

    // Client accepts or rejects a proposal
    @Transactional
    public ProjectProposalResponse updateProposalStatus(
            Long proposalId,
            ProjectProposalStatus status,
            String clientEmail) {

        ProjectProposal proposal = proposalRepository.findById(proposalId)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Proposal not found"));

        Project project = proposal.getProject();

        if (!Objects.equals(
                project.getClient().getEmail(), clientEmail)) {

            throw new AccessDeniedException(
                    "You are not authorized to update this proposal");
        }

        if (proposal.getStatus() != ProjectProposalStatus.PENDING) {
            throw new IllegalStateException(
                    "This proposal has already been processed");
        }

        if (status == null || status == ProjectProposalStatus.PENDING) {
            throw new IllegalArgumentException(
                    "Choose ACCEPTED or REJECTED");
        }

        // Handle proposal acceptance
        if (status == ProjectProposalStatus.ACCEPTED) {

            if (project.getStatus() != ProjectStatus.OPEN) {
                throw new IllegalStateException(
                        "This project is already closed");
            }

            // Accept the selected proposal
            proposal.setStatus(ProjectProposalStatus.ACCEPTED);

            ProjectProposal updated = proposalRepository.save(proposal);

            // Close the project
            project.setStatus(ProjectStatus.CLOSED);
            projectRepository.save(project);

            // Reject all other pending proposals
            List<ProjectProposal> otherProposals =
                    proposalRepository.findByProjectId(project.getId());

            for (ProjectProposal otherProposal : otherProposals) {

                if (!Objects.equals(
                        otherProposal.getId(), proposal.getId())
                        && otherProposal.getStatus() == ProjectProposalStatus.PENDING) {

                    otherProposal.setStatus(ProjectProposalStatus.REJECTED);

                    proposalRepository.save(otherProposal);

                    notificationService.createNotification(
                            otherProposal.getFreelancer(),
                            "Your proposal for "
                                    + project.getTitle()
                                    + " has been rejected because another freelancer "
                                    + "was selected for this project.",
                            NotificationType.PROJECT_PROPOSAL_REJECTED
                    );
                }
            }

            // Notify the selected freelancer
            notificationService.createNotification(
                    proposal.getFreelancer(),
                    "Congratulations! Your proposal for "
                            + project.getTitle() + " has been accepted.",
                    NotificationType.PROJECT_PROPOSAL_ACCEPTED
            );

            return new ProjectProposalResponse(updated);
        }

        // Handle proposal rejection
        proposal.setStatus(ProjectProposalStatus.REJECTED);

        ProjectProposal updated = proposalRepository.save(proposal);

        notificationService.createNotification(
                proposal.getFreelancer(),
                "Your proposal for "
                        + project.getTitle() + " has been rejected.",
                NotificationType.PROJECT_PROPOSAL_REJECTED
        );

        return new ProjectProposalResponse(updated);
    }
}