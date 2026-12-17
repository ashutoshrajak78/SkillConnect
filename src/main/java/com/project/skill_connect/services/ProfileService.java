package com.project.skill_connect.services;

import java.nio.file.Path;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;
import org.springframework.web.multipart.MultipartFile;

import com.project.skill_connect.dto.ProfileResponse;
import com.project.skill_connect.dto.ProfileUpdateRequest;
import com.project.skill_connect.dto.PublicFreelancerProfileResponse;
import com.project.skill_connect.entities.Role;
import com.project.skill_connect.entities.User;
import com.project.skill_connect.repositories.UserRepository;
import java.util.List;
import com.project.skill_connect.dto.FreelancerDirectoryResponse;

@Service
public class ProfileService {

    private final UserRepository userRepository;
    private final ImageStorageService imageStorageService;
    private final ResumeStorageService resumeStorageService;

    public ProfileService(
            UserRepository userRepository,
            ImageStorageService imageStorageService,
            ResumeStorageService resumeStorageService) {

        this.userRepository = userRepository;
        this.imageStorageService = imageStorageService;
        this.resumeStorageService = resumeStorageService;
    }

    private User getAuthenticatedUser() {

        Authentication authentication =
                SecurityContextHolder.getContext().getAuthentication();

        String email = authentication.getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new RuntimeException("User not found"));
    }

    @Transactional(readOnly = true)
    public ProfileResponse getMyProfile() {

        User user = getAuthenticatedUser();

        return mapToProfileResponse(user);
    }

    @Transactional
    public ProfileResponse updateMyProfile(ProfileUpdateRequest request) {

        User user = getAuthenticatedUser();

        user.setName(request.getName());
        user.setContact(request.getContact());
        user.setBio(request.getBio());
        user.setSkills(request.getSkills());

        User updatedUser = userRepository.save(user);

        return mapToProfileResponse(updatedUser);
    }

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
                user.getProfilePicture(),
                user.hasResume()
        );
    }

    @Transactional
    public ProfileResponse uploadProfilePicture(MultipartFile file) {

        User user = getAuthenticatedUser();

        String oldImageUrl = user.getProfilePicture();

        String newImageUrl = imageStorageService.storeImage(file);

        user.setProfilePicture(newImageUrl);

        User updatedUser = userRepository.save(user);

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

    // ================= RESUME MANAGEMENT =================

    // Upload or replace resume
    @Transactional
    public void uploadResume(MultipartFile file) {

        User user = getAuthenticatedUser();

        if (user.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can upload resumes");
        }

        String oldFilename = user.getResumeFileName();

        String newFilename = resumeStorageService.storeResume(file);

        String originalFilename = file.getOriginalFilename();

        try {

            user.setResumeFileName(newFilename);
            user.setResumeOriginalName(originalFilename);

            userRepository.save(user);

        } catch (RuntimeException e) {

            resumeStorageService.deleteResume(newFilename);
            throw e;
        }

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {

                    @Override
                    public void afterCommit() {

                        if (oldFilename != null &&
                                !oldFilename.equals(newFilename)) {

                            resumeStorageService.deleteResume(oldFilename);
                        }
                    }

                    @Override
                    public void afterCompletion(int status) {

                        if (status != STATUS_COMMITTED) {
                            resumeStorageService.deleteResume(newFilename);
                        }
                    }
                }
        );
    }

    // Get logged-in freelancer's resume
    @Transactional(readOnly = true)
    public ResumeFile getMyResume() {

        User user = getAuthenticatedUser();

        if (user.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can access their own resume");
        }

        return getResumeFile(user);
    }

    // Get a freelancer's resume for an authorized recruiter/client
    @Transactional(readOnly = true)
    public ResumeFile getFreelancerResume(Long freelancerId) {

        User requester = getAuthenticatedUser();

        User freelancer = userRepository.findById(freelancerId)
                .filter(user -> user.getRole() == Role.FREELANCER)
                .orElseThrow(() ->
                        new RuntimeException("Freelancer not found"));

        boolean isOwner =
                requester.getId().equals(freelancer.getId());

        boolean isRecruiterOrClient =
                requester.getRole() == Role.RECRUITER ||
                requester.getRole() == Role.CLIENT;

        if (!isOwner && !isRecruiterOrClient) {
            throw new AccessDeniedException(
                    "You are not allowed to access this resume");
        }

        return getResumeFile(freelancer);
    }

    private ResumeFile getResumeFile(User user) {

        if (!user.hasResume()) {
            throw new RuntimeException("Resume not found");
        }

        Path path = resumeStorageService.getResumePath(
                user.getResumeFileName());

        return new ResumeFile(
                path,
                user.getResumeOriginalName()
        );
    }

    // Delete own resume
    @Transactional
    public void deleteResume() {

        User user = getAuthenticatedUser();

        if (user.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can delete resumes");
        }

        String oldFilename = user.getResumeFileName();

        if (oldFilename == null) {
            throw new RuntimeException("No resume found");
        }

        user.setResumeFileName(null);
        user.setResumeOriginalName(null);

        userRepository.save(user);

        TransactionSynchronizationManager.registerSynchronization(
                new TransactionSynchronization() {

                    @Override
                    public void afterCommit() {
                        resumeStorageService.deleteResume(oldFilename);
                    }
                }
        );
    }

    // Resume file information returned to the controller
    public record ResumeFile(
            Path path,
            String originalFilename) {
    }

    @Transactional(readOnly = true)
    public List<FreelancerDirectoryResponse> searchFreelancers(String search) {

        String keyword = (search == null || search.isBlank())
                ? ""
                : search.trim();

        return userRepository.searchFreelancers(keyword)
                .stream()
                .map(FreelancerDirectoryResponse::new)
                .toList();
    }
}