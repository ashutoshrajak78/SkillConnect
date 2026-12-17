package com.project.skill_connect.controllers;

import java.security.Principal;
import java.util.List;

import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.project.skill_connect.dto.ProjectProposalRequest;
import com.project.skill_connect.dto.ProjectProposalResponse;
import com.project.skill_connect.dto.UpdateProjectProposalStatusRequest;
import com.project.skill_connect.services.ProjectProposalService;

import jakarta.validation.Valid;

import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@SecurityRequirement(name = "bearerAuth")
@RestController
@RequestMapping("/api/project-proposals")
public class ProjectProposalController {

    private final ProjectProposalService proposalService;

    public ProjectProposalController(
            ProjectProposalService proposalService) {

        this.proposalService = proposalService;
    }

    // Freelancer submits proposal
    @PreAuthorize("hasRole('FREELANCER')")
    @PostMapping("/project/{projectId}")
    public ProjectProposalResponse submitProposal(
            @PathVariable Long projectId,
            @Valid @RequestBody ProjectProposalRequest request,
            Principal principal) {

        return proposalService.submitProposal(
                projectId,
                request.getCoverLetter(),
                request.getProposedBudget(),
                principal.getName()
        );
    }

    // Freelancer views their proposals
    @PreAuthorize("hasRole('FREELANCER')")
    @GetMapping("/my")
    public List<ProjectProposalResponse> getMyProposals(
            Principal principal) {

        return proposalService.getMyProposals(principal.getName());
    }

    // Client views proposals for a project
    @PreAuthorize("hasRole('CLIENT')")
    @GetMapping("/project/{projectId}")
    public List<ProjectProposalResponse> getProjectProposals(
            @PathVariable Long projectId,
            Principal principal) {

        return proposalService.getProjectProposals(
                projectId, principal.getName());
    }

    // Client accepts/rejects proposal
    @PreAuthorize("hasRole('CLIENT')")
    @PatchMapping("/{proposalId}/status")
    public ProjectProposalResponse updateProposalStatus(
            @PathVariable Long proposalId,
            @Valid @RequestBody UpdateProjectProposalStatusRequest request,
            Principal principal) {

        return proposalService.updateProposalStatus(
                proposalId,
                request.getStatus(),
                principal.getName()
        );
    }
}