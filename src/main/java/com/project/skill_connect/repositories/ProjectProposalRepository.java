package com.project.skill_connect.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.skill_connect.entities.ProjectProposal;
import com.project.skill_connect.entities.ProjectProposalStatus;

public interface ProjectProposalRepository
        extends JpaRepository<ProjectProposal, Long> {

    boolean existsByFreelancerIdAndProjectId(
            Long freelancerId, Long projectId);

    List<ProjectProposal> findByFreelancerId(Long freelancerId);

    List<ProjectProposal> findByProjectId(Long projectId);

    Optional<ProjectProposal> findByIdAndFreelancerId(
            Long proposalId, Long freelancerId);

    long countByProjectClientId(Long clientId);

    long countByProjectClientIdAndStatus(
            Long clientId, ProjectProposalStatus status);

        boolean existsByProjectIdAndStatus(
                Long projectId,
                ProjectProposalStatus status
        );
}