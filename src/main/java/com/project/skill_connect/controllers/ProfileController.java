package com.project.skill_connect.controllers;

import java.nio.charset.StandardCharsets;
import java.nio.file.Files;

import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.http.HttpStatus;

import com.project.skill_connect.dto.ProfileResponse;
import com.project.skill_connect.dto.ProfileUpdateRequest;
import com.project.skill_connect.dto.PublicFreelancerProfileResponse;
import com.project.skill_connect.services.ProfileService;
import com.project.skill_connect.services.ProfileService.ResumeFile;

import jakarta.validation.Valid;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import java.util.List;
import com.project.skill_connect.dto.FreelancerDirectoryResponse;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.security.access.prepost.PreAuthorize;

@RestController
@RequestMapping("/api/users")
@SecurityRequirement(name = "bearerAuth")
public class ProfileController {

    private final ProfileService profileService;

    public ProfileController(ProfileService profileService) {
        this.profileService = profileService;
    }

    // Get logged-in user's profile
    @SecurityRequirement(name = "bearerAuth")
    @GetMapping("/me")
    public ResponseEntity<ProfileResponse> getMyProfile() {

        ProfileResponse profile = profileService.getMyProfile();

        return ResponseEntity.ok(profile);
    }

    // Update logged-in user's profile
    @SecurityRequirement(name = "bearerAuth")
    @PutMapping("/me")
    public ResponseEntity<ProfileResponse> updateMyProfile(
            @Valid @RequestBody ProfileUpdateRequest request) {

        ProfileResponse updatedProfile =
                profileService.updateMyProfile(request);

        return ResponseEntity.ok(updatedProfile);
    }

    // Get public freelancer profile
    @GetMapping("/{userId}")
    public ResponseEntity<PublicFreelancerProfileResponse> getFreelancerProfile(
            @PathVariable Long userId) {

        PublicFreelancerProfileResponse profile =
                profileService.getFreelancerProfile(userId);

        return ResponseEntity.ok(profile);
    }

    // Upload or replace profile picture
    @SecurityRequirement(name = "bearerAuth")
    @PostMapping(
        value = "/me/profile-picture",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<ProfileResponse> uploadProfilePicture(
            @RequestParam("file") MultipartFile file) {

        ProfileResponse response =
                profileService.uploadProfilePicture(file);

        return ResponseEntity.ok(response);
    }

    // ================= RESUME MANAGEMENT =================

    // Upload or replace resume
    @SecurityRequirement(name = "bearerAuth")
    @PostMapping(
        value = "/me/resume",
        consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public ResponseEntity<String> uploadResume(
            @RequestParam("file") MultipartFile file) {

        profileService.uploadResume(file);

        return ResponseEntity.ok(
                "Resume uploaded successfully");
    }

    // View own resume
    @SecurityRequirement(name = "bearerAuth")
    @GetMapping("/me/resume")
    public ResponseEntity<Resource> getMyResume() {

        ResumeFile resume = profileService.getMyResume();

        return buildResumeResponse(resume);
    }

    // View a freelancer's resume
    // Accessible to the resume owner, recruiters and clients
    @SecurityRequirement(name = "bearerAuth")
    @GetMapping("/{userId}/resume")
    public ResponseEntity<Resource> getFreelancerResume(
            @PathVariable Long userId) {

        ResumeFile resume =
                profileService.getFreelancerResume(userId);

        return buildResumeResponse(resume);
    }

    // Delete own resume
    @SecurityRequirement(name = "bearerAuth")
    @DeleteMapping("/me/resume")
    public ResponseEntity<String> deleteResume() {

        profileService.deleteResume();

        return ResponseEntity.ok(
                "Resume deleted successfully");
    }

    // Common response for viewing PDF resumes
    private ResponseEntity<Resource> buildResumeResponse(
            ResumeFile resume) {

        if (!Files.exists(resume.path()) ||
                !Files.isRegularFile(resume.path())) {

            throw new ResponseStatusException(
                    HttpStatus.NOT_FOUND,
                    "Resume file not found");
        }

        Resource resource =
                new FileSystemResource(resume.path());

        ContentDisposition contentDisposition =
                ContentDisposition.inline()
                        .filename(
                                resume.originalFilename(),
                                StandardCharsets.UTF_8)
                        .build();

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(
                        HttpHeaders.CONTENT_DISPOSITION,
                        contentDisposition.toString())
                .contentLength(resume.path().toFile().length())
                .body(resource);
    }

    // Browse and search freelancers
    @SecurityRequirement(name = "bearerAuth")
    @PreAuthorize("hasAnyRole('RECRUITER', 'CLIENT')")
    @GetMapping("/freelancers")
    public ResponseEntity<List<FreelancerDirectoryResponse>> searchFreelancers(
            @RequestParam(defaultValue = "") String search) {

        return ResponseEntity.ok(
                profileService.searchFreelancers(search));
    }
}