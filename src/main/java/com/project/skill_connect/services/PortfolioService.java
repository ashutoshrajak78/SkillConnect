package com.project.skill_connect.services;

import java.util.List;

import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.skill_connect.dto.PortfolioRequest;
import com.project.skill_connect.dto.PortfolioResponse;
import com.project.skill_connect.entities.Portfolio;
import com.project.skill_connect.entities.Role;
import com.project.skill_connect.entities.User;
import com.project.skill_connect.repositories.PortfolioRepository;
import com.project.skill_connect.repositories.UserRepository;

import com.project.skill_connect.exceptions.ResourceNotFoundException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.web.multipart.MultipartFile;
import org.springframework.transaction.support.TransactionSynchronization;
import org.springframework.transaction.support.TransactionSynchronizationManager;

@Service
public class PortfolioService {

    private final PortfolioRepository portfolioRepository;
    private final UserRepository userRepository;
    private final ImageStorageService imageStorageService;

    public PortfolioService(
            PortfolioRepository portfolioRepository,
            UserRepository userRepository,
            ImageStorageService imageStorageService) {
        this.portfolioRepository = portfolioRepository;
        this.userRepository = userRepository;
        this.imageStorageService = imageStorageService;
    }

    // Get currently authenticated user
    private User getAuthenticatedUser() {
        String email = SecurityContextHolder.getContext()
                .getAuthentication()
                .getName();

        return userRepository.findByEmail(email)
                .orElseThrow(() ->
                        new ResourceNotFoundException("User not found"));
    }

    // Ensure only freelancers can manage portfolios
    private User getAuthenticatedFreelancer() {
        User user = getAuthenticatedUser();

        if (user.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can manage portfolio projects");
        }

        return user;
    }

    // Add portfolio project
    @Transactional
    public PortfolioResponse createPortfolio(PortfolioRequest request) {

        User freelancer = getAuthenticatedFreelancer();

        Portfolio portfolio = new Portfolio();

        portfolio.setTitle(request.getTitle());
        portfolio.setDescription(request.getDescription());
        portfolio.setTechnologies(request.getTechnologies());
        portfolio.setProjectUrl(request.getProjectUrl());
        portfolio.setGithubUrl(request.getGithubUrl());
        portfolio.setFreelancer(freelancer);

        Portfolio savedPortfolio = portfolioRepository.save(portfolio);

        return mapToResponse(savedPortfolio);
    }

    // Get own portfolio projects
    @Transactional(readOnly = true)
    public List<PortfolioResponse> getMyPortfolio() {

        User freelancer = getAuthenticatedFreelancer();

        return portfolioRepository
                .findByFreelancerId(freelancer.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Update portfolio project
    @Transactional
    public PortfolioResponse updatePortfolio(
            Long portfolioId,
            PortfolioRequest request) {

        User freelancer = getAuthenticatedFreelancer();

        Portfolio portfolio = portfolioRepository
                .findByIdAndFreelancerId(
                        portfolioId,
                        freelancer.getId())
               .orElseThrow(() ->
        new ResourceNotFoundException("Portfolio project not found"));

        portfolio.setTitle(request.getTitle());
        portfolio.setDescription(request.getDescription());
        portfolio.setTechnologies(request.getTechnologies());
        portfolio.setProjectUrl(request.getProjectUrl());
        portfolio.setGithubUrl(request.getGithubUrl());

        Portfolio updatedPortfolio =
                portfolioRepository.save(portfolio);

        return mapToResponse(updatedPortfolio);
    }

        // Upload or replace portfolio project image
        @Transactional
        public PortfolioResponse uploadPortfolioImage(
                Long portfolioId,
                MultipartFile file) {

        User freelancer = getAuthenticatedFreelancer();

        Portfolio portfolio = portfolioRepository
                .findByIdAndFreelancerId(
                        portfolioId,
                        freelancer.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Portfolio project not found"));

        // Store existing image URL
        String oldImageUrl = portfolio.getImageUrl();

        // Upload new image
        String newImageUrl = imageStorageService.storeImage(file);

        // Update portfolio image
        portfolio.setImageUrl(newImageUrl);

        Portfolio updatedPortfolio =
                portfolioRepository.save(portfolio);

        // Delete old image after successful database commit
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

        return mapToResponse(updatedPortfolio);
        }

        // Delete portfolio project and its uploaded image
        @Transactional
        public void deletePortfolio(Long portfolioId) {

        User freelancer = getAuthenticatedFreelancer();

        Portfolio portfolio = portfolioRepository
                .findByIdAndFreelancerId(
                        portfolioId,
                        freelancer.getId())
                .orElseThrow(() ->
                        new ResourceNotFoundException(
                                "Portfolio project not found"));

        String imageUrl = portfolio.getImageUrl();

        portfolioRepository.delete(portfolio);

        // Delete image only after successful database commit
        if (imageUrl != null) {
                TransactionSynchronizationManager.registerSynchronization(
                        new TransactionSynchronization() {

                        @Override
                        public void afterCommit() {
                                imageStorageService.deleteImage(imageUrl);
                        }
                        }
                );
        }
        }

    // Get public portfolio of a freelancer
    @Transactional(readOnly = true)
    public List<PortfolioResponse> getFreelancerPortfolio(Long freelancerId) {

       User freelancer = userRepository.findById(freelancerId)
        .filter(user -> user.getRole() == Role.FREELANCER)
        .orElseThrow(() ->
                new ResourceNotFoundException("Freelancer not found"));
        return portfolioRepository
                .findByFreelancerId(freelancer.getId())
                .stream()
                .map(this::mapToResponse)
                .toList();
    }

    // Convert Entity to DTO
    private PortfolioResponse mapToResponse(Portfolio portfolio) {

        return new PortfolioResponse(
                portfolio.getId(),
                portfolio.getTitle(),
                portfolio.getDescription(),
                portfolio.getTechnologies(),
                portfolio.getProjectUrl(),
                portfolio.getGithubUrl(),
                portfolio.getImageUrl(),
                portfolio.getFreelancer().getId(),
                portfolio.getCreatedAt(),
                portfolio.getUpdatedAt()
        );
        }
}