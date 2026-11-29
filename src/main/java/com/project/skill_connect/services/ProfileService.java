package com.project.skill_connect.services;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.skill_connect.dto.ProfileResponse;
import com.project.skill_connect.dto.ProfileUpdateRequest;
import com.project.skill_connect.entities.User;
import com.project.skill_connect.repositories.UserRepository;

import com.project.skill_connect.dto.PublicFreelancerProfileResponse;
import com.project.skill_connect.entities.Role;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final ImageStorageService imageStorageService;

    public ProfileService(
            UserRepository userRepository,
            ImageStorageService imageStorageService) {

        this.userRepository = userRepository;
        this.imageStorageService = imageStorageService;
    }

    // Get currently authenticated user
    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    // Get own profile
    @Transactional(readOnly = true)
    public ProfileResponse getMyProfile() {

        User user = getAuthenticatedUser();

        return mapToProfileResponse(user);
    }

    // Update own profile
    @Transactional
    public ProfileResponse updateMyProfile(ProfileUpdateRequest request) {

        User user = getAuthenticatedUser();

        user.setName(request.getName());
        user.setContact(request.getContact());
        user.setBio(request.getBio());
        user.setSkills(request.getSkills());
        user.setProfilePicture(request.getProfilePicture());

        User updatedUser = userRepository.save(user);

        return mapToProfileResponse(updatedUser);
    }

    // Convert User entity to ProfileResponse DTO
    private ProfileResponse mapToProfileResponse(User user) {

        return new ProfileResponse(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getContact(),
                user.getBio(),
                user.getSkills(),
                user.getProfilePicture(),
                user.getRole(),
                user.getCreatedAt()
        );
    }

    @Transactional(readOnly = true)
    public PublicFreelancerProfileResponse getFreelancerProfile(Long userId) {

        User user = userRepository.findById(userId)
                .filter(u -> u.getRole() == Role.FREELANCER)
                .orElseThrow(() ->
                        new RuntimeException("Freelancer profile not found"));

        return new PublicFreelancerProfileResponse(
                user.getId(),
                user.getName(),
                user.getBio(),
                user.getSkills(),
                user.getProfilePicture()
        );
    }

   @Transactional
    public ProfileResponse uploadProfilePicture(MultipartFile file) {

        User user = getAuthenticatedUser();

        // Store the existing image URL
        String oldImageUrl = user.getProfilePicture();

        // Upload the new image
        String newImageUrl = imageStorageService.storeImage(file);

        // Update profile picture
        user.setProfilePicture(newImageUrl);

        User updatedUser = userRepository.save(user);

        // Delete old image only after successful database commit
        if (oldImageUrl != null && !oldImageUrl.equals(newImageUrl)) {

            TransactionSynchronizationManager.registerSynchronization(
                    new TransactionSynchronization() {

                        @Override
                        public void afterCommit() {
                            imageStorageService.deleteImage(oldImageUrl);
                        }
                    }
            );
        }

        return mapToProfileResponse(updatedUser);
    }
}