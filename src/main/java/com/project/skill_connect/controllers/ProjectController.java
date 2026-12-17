package com.project.skill_connect.controllers;

import java.security.Principal;
import java.util.List;

import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import com.project.skill_connect.dto.ProjectRequest;
import com.project.skill_connect.dto.ProjectResponse;
import com.project.skill_connect.services.ProjectService;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/api/projects")
public class ProjectController {

    private final ProjectService projectService;

    public ProjectController(ProjectService projectService) {
        this.projectService = projectService;
    }

    @PreAuthorize("hasRole('CLIENT')")
    @PostMapping
    public ProjectResponse createProject(
            @Valid @RequestBody ProjectRequest request,
            Principal principal) {

        return projectService.createProject(
                request, principal.getName());
    }

    @PreAuthorize("hasAnyRole('CLIENT','FREELANCER','RECRUITER')")
    @GetMapping
    public List<ProjectResponse> getAllProjects() {
        return projectService.getAllProjects();
    }

    @PreAuthorize("hasRole('CLIENT')")
    @GetMapping("/my")
    public List<ProjectResponse> getMyProjects(Principal principal) {
        return projectService.getMyProjects(principal.getName());
    }

    @PreAuthorize("hasAnyRole('CLIENT','FREELANCER','RECRUITER')")
    @GetMapping("/{id}")
    public ProjectResponse getProjectById(@PathVariable Long id) {
        return projectService.getProjectById(id);
    }

    @PreAuthorize("hasRole('CLIENT')")
    @PutMapping("/{id}")
    public ProjectResponse updateProject(
            @PathVariable Long id,
            @Valid @RequestBody ProjectRequest request,
            Principal principal) {

        return projectService.updateProject(
                id, request, principal.getName());
    }

    @PreAuthorize("hasRole('CLIENT')")
    @PatchMapping("/{id}/close")
    public ProjectResponse closeProject(
            @PathVariable Long id,
            Principal principal) {

        return projectService.closeProject(
                id, principal.getName());
    }

    @PreAuthorize("hasRole('CLIENT')")
    @PatchMapping("/{id}/reopen")
    public ProjectResponse reopenProject(
            @PathVariable Long id,
            Principal principal) {

        return projectService.reopenProject(
                id, principal.getName());
    }

    @PreAuthorize("hasRole('CLIENT')")
    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteProject(
            @PathVariable Long id,
            Principal principal) {

        projectService.deleteProject(id, principal.getName());

        return ResponseEntity.noContent().build();
    }
}