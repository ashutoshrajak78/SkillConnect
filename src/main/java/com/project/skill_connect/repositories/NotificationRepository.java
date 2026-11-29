package com.project.skill_connect.repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

import com.project.skill_connect.entities.Notification;

public interface NotificationRepository
        extends JpaRepository<Notification, Long> {

    // Get all notifications for a user
    List<Notification> findByUserIdOrderByCreatedAtDesc(Long userId);

    // Get unread notifications for a user
    List<Notification> findByUserIdAndReadFalseOrderByCreatedAtDesc(
            Long userId);

    // Count unread notifications
    long countByUserIdAndReadFalse(Long userId);
}