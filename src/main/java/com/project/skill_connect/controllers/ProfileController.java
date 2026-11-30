package com.project.skill_connect.controllers;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.project.skill_connect.dto.ProfileResponse;
import com.project.skill_connect.dto.ProfileUpdateRequest;
import com.project.skill_connect.services.ProfileService;

import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;

import com.project.skill_connect.dto.PublicFreelancerProfileResponse;

import jakarta.validation.Valid;
import org.springframework.http.MediaType;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.web.bind.annotation.RequestParam;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;

@RestController
@RequestMapping("/api/users")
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

    

}