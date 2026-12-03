package com.project.skill_connect.services;

import java.util.List;
import java.util.Objects;

import org.springframework.security.access.AccessDeniedException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.project.skill_connect.dto.JobApplicationResponse;
import com.project.skill_connect.entities.ApplicationStatus;
import com.project.skill_connect.entities.Job;
import com.project.skill_connect.entities.JobApplication;
import com.project.skill_connect.entities.JobStatus;
import com.project.skill_connect.entities.NotificationType;
import com.project.skill_connect.entities.Role;
import com.project.skill_connect.entities.User;
import com.project.skill_connect.exceptions.DuplicateApplicationException;
import com.project.skill_connect.exceptions.ResourceNotFoundException;
import com.project.skill_connect.repositories.JobApplicationRepository;
import com.project.skill_connect.repositories.JobRepository;
import com.project.skill_connect.repositories.UserRepository;

@Service
public class JobApplicationService {

    private final JobApplicationRepository applicationRepository;
    private final JobRepository jobRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;

    public JobApplicationService(
            JobApplicationRepository applicationRepository,
            JobRepository jobRepository,
            UserRepository userRepository,
            NotificationService notificationService) {

        this.applicationRepository = applicationRepository;
        this.jobRepository = jobRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
    }

    // Freelancer applies for a job
    @Transactional
    public JobApplicationResponse applyForJob(
            Long jobId, String coverLetter, String freelancerEmail) {

        User freelancer = userRepository.findByEmail(freelancerEmail)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Freelancer not found"));

        if (freelancer.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can apply for jobs");
        }

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Job not found with ID: " + jobId));

        if (job.getStatus() != JobStatus.APPROVED) {
            throw new ResourceNotFoundException(
                    "This job is not available for applications");
        }

        if (applicationRepository.existsByFreelancerIdAndJobId(
                freelancer.getId(), jobId)) {
            throw new DuplicateApplicationException(
                    "You have already applied for this job");
        }

        JobApplication application = new JobApplication();
        application.setFreelancer(freelancer);
        application.setJob(job);
        application.setCoverLetter(coverLetter);
        application.setStatus(ApplicationStatus.PENDING);

        JobApplication savedApplication =
                applicationRepository.save(application);

        // Notify recruiter about the new application
        notificationService.createNotification(
                job.getRecruiter(),
                freelancer.getName() + " has applied for your job: "
                        + job.getTitle(),
                NotificationType.NEW_APPLICATION
        );

        return new JobApplicationResponse(savedApplication);
    }

    // Freelancer views their own applications
    @Transactional(readOnly = true)
    public List<JobApplicationResponse> getMyApplications(
            String freelancerEmail) {

        User freelancer = userRepository.findByEmail(freelancerEmail)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Freelancer not found"));

        if (freelancer.getRole() != Role.FREELANCER) {
            throw new AccessDeniedException(
                    "Only freelancers can view their applications");
        }

        return applicationRepository.findByFreelancerId(freelancer.getId())
                .stream()
                .map(JobApplicationResponse::new)
                .toList();
    }

    public List<JobApplicationResponse> getApplicationsForJob(
            Long jobId, String recruiterEmail) {

        Job job = jobRepository.findById(jobId)
                .orElseThrow(() -> new ResourceNotFoundException(
                        "Job not found with id: " + jobId));

        if (!Objects.equals(
                job.getRecruiter().getEmail(), recruiterEmail)) {
            throw new AccessDeniedException(
                    "You are not authorized to view applications for this job");
        }

        return applicationRepository.findByJobId(jobId)
                .stream()
                .map(JobApplicationResponse::new)
                .toList();
    }

    @Transactional
    public JobApplicationResponse updateApplicationStatus(
            Long applicationId,
            ApplicationStatus status,
            String recruiterEmail) {

        JobApplication application =
                applicationRepository.findById(applicationId)
                        .orElseThrow(() -> new ResourceNotFoundException(
                                "Application not found with id: " + applicationId));

        String jobOwnerEmail = application.getJob()
                .getRecruiter()
                .getEmail();

        if (!Objects.equals(jobOwnerEmail, recruiterEmail)) {
            throw new AccessDeniedException(
                    "You are not authorized to update this application");
        }

        // Check whether the status actually changed
        ApplicationStatus previousStatus = application.getStatus();

        application.setStatus(status);

        JobApplication updatedApplication =
                applicationRepository.save(application);

        // Notify freelancer only when status changes
        if (previousStatus != status) {

            if (status == ApplicationStatus.ACCEPTED) {

                notificationService.createNotification(
                        application.getFreelancer(),
                        "Congratulations! Your application for "
                                + application.getJob().getTitle()
                                + " has been accepted.",
                        NotificationType.APPLICATION_ACCEPTED
                );

            } else if (status == ApplicationStatus.REJECTED) {

                notificationService.createNotification(
                        application.getFreelancer(),
                        "Your application for "
                                + application.getJob().getTitle()
                                + " has been rejected.",
                        NotificationType.APPLICATION_REJECTED
                );
            }
        }

        return new JobApplicationResponse(updatedApplication);
    }
}