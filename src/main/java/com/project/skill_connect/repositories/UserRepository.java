package com.project.skill_connect.repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.skill_connect.entities.User;
import com.project.skill_connect.entities.Role;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import java.util.List;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface UserRepository extends JpaRepository<User, Long> {
    boolean existsByEmail(String email);
    Optional<User> findByEmail(String email);

    long countByRole(Role role);

    Page<User> findByNameContainingIgnoreCaseOrEmailContainingIgnoreCase(
        String name, String email, Pageable pageable);

    Page<User> findByRole(Role role, Pageable pageable);

    @Query("""
        SELECT u FROM User u
        WHERE u.role = com.project.skill_connect.entities.Role.FREELANCER
        AND u.active = true
        AND (
            LOWER(u.name) LIKE LOWER(CONCAT('%', :search, '%'))
            OR LOWER(COALESCE(u.skills, '')) LIKE LOWER(CONCAT('%', :search, '%'))
        )
        ORDER BY u.createdAt DESC
    """)
    List<User> searchFreelancers(@Param("search") String search);
}
