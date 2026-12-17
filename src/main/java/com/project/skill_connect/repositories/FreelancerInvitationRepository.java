package com.project.skill_connect.repositories;

import java.util.List;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.skill_connect.entities.FreelancerInvitation;
import com.project.skill_connect.entities.FreelancerInvitationStatus;

public interface FreelancerInvitationRepository
        extends JpaRepository<FreelancerInvitation, Long> {

    List<FreelancerInvitation> findByFreelancerIdOrderByCreatedAtDesc(
            Long freelancerId);

    List<FreelancerInvitation> findBySenderIdOrderByCreatedAtDesc(
            Long senderId);

    Optional<FreelancerInvitation> findByIdAndFreelancerId(
            Long id, Long freelancerId);

    boolean existsBySenderIdAndFreelancerIdAndStatus(
            Long senderId,
            Long freelancerId,
            FreelancerInvitationStatus status);
}
