package com.project.skill_connect.services;

import java.util.List;
import java.util.Objects;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.security.access.AccessDeniedException;

import com.project.skill_connect.dto.ProjectRequest;
import com.project.skill_connect.dto.ProjectResponse;
import com.project.skill_connect.entities.*;
import com.project.skill_connect.repositories.*;

import com.project.skill_connect.exceptions.ResourceNotFoundException;

@Service
public class ProjectService {

    private final ProjectRepository projectRepository;
    private final UserRepository userRepository;
    private final ProjectProposalRepository proposalRepository;

    public ProjectService(
            ProjectRepository projectRepository,
            UserRepository userRepository,
            ProjectProposalRepository proposalRepository) {

        this.projectRepository = projectRepository;
        this.userRepository = userRepository;
        this.proposalRepository = proposalRepository;
    }

    @Transactional
    public ProjectResponse createProject(ProjectRequest request, String email) {

        User client = getClient(email);

        Project project = new Project();
        updateProjectFields(project, request);
        project.setClient(client);
        project.setStatus(ProjectStatus.OPEN);

        return toResponse(projectRepository.save(project));
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getAllProjects() {
        return projectRepository.findByStatus(ProjectStatus.OPEN)
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public List<ProjectResponse> getMyProjects(String email) {

        User client = getClient(email);

        return projectRepository.findByClientId(client.getId())
                .stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional(readOnly = true)
    public ProjectResponse getProjectById(Long id) {

        Project project = projectRepository.findById(id)
                .filter(p -> p.getStatus() == ProjectStatus.OPEN)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Open project not found"));

        return toResponse(project);
    }

    @Transactional
    public ProjectResponse updateProject(
            Long id, ProjectRequest request, String email) {

        Project project = getOwnedProject(id, email);

        updateProjectFields(project, request);

        return toResponse(projectRepository.save(project));
    }

    @Transactional
    public void deleteProject(Long id, String email) {

        Project project = getOwnedProject(id, email);

        projectRepository.delete(project);
    }

    private User getClient(String email) {

        User client = userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Client not found"));

        if (client.getRole() != Role.CLIENT) {
            throw new AccessDeniedException(
                    "Only clients can manage projects");
        }

        return client;
    }

    private Project getOwnedProject(Long id, String email) {

        Project project = projectRepository.findById(id)
                .orElseThrow(() ->
                        new ResourceNotFoundException("Project not found"));

        if (!Objects.equals(project.getClient().getEmail(), email)) {
            throw new AccessDeniedException(
                    "You can only manage your own projects");
        }

        return project;
    }

    private void updateProjectFields(
            Project project, ProjectRequest request) {

        project.setTitle(request.getTitle());
        project.setDescription(request.getDescription());
        project.setCategory(request.getCategory());
        project.setBudget(request.getBudget());
        project.setLocation(request.getLocation());
        project.setDeadline(request.getDeadline());
    }

    private ProjectResponse toResponse(Project project) {

        return new ProjectResponse(
                project.getId(),
                project.getTitle(),
                project.getDescription(),
                project.getCategory(),
                project.getBudget(),
                project.getLocation(),
                project.getDeadline(),
                project.getStatus(),
                project.getClient().getName(),
                project.getCreatedAt()
        );
    }

    @Transactional
    public ProjectResponse closeProject(Long id, String email) {

        Project project = getOwnedProject(id, email);

        if (project.getStatus() != ProjectStatus.OPEN) {
            throw new IllegalStateException(
                    "This project is already closed");
        }

        project.setStatus(ProjectStatus.CLOSED);

        return toResponse(projectRepository.save(project));
    }

    @Transactional
    public ProjectResponse reopenProject(Long id, String email) {

        Project project = getOwnedProject(id, email);

        if (project.getStatus() != ProjectStatus.CLOSED) {
            throw new IllegalStateException(
                    "Only closed projects can be reopened");
        }

        boolean alreadyAssigned = proposalRepository.existsByProjectIdAndStatus(
                id, ProjectProposalStatus.ACCEPTED);

        if (alreadyAssigned) {
            throw new IllegalStateException(
                    "This project cannot be reopened because a freelancer has already been selected");
        }

        project.setStatus(ProjectStatus.OPEN);

        return toResponse(projectRepository.save(project));
    }
}