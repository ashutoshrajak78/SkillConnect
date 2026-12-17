package com.project.skill_connect.dto;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

import com.project.skill_connect.entities.ProjectStatus;

public class ProjectResponse {

    private Long id;
    private String title;
    private String description;
    private String category;
    private BigDecimal budget;
    private String location;
    private LocalDate deadline;
    private ProjectStatus status;
    private String clientName;
    private LocalDateTime createdAt;

    public ProjectResponse(Long id, String title, String description,
            String category, BigDecimal budget, String location,
            LocalDate deadline, ProjectStatus status,
            String clientName, LocalDateTime createdAt) {

        this.id = id;
        this.title = title;
        this.description = description;
        this.category = category;
        this.budget = budget;
        this.location = location;
        this.deadline = deadline;
        this.status = status;
        this.clientName = clientName;
        this.createdAt = createdAt;
    }

    public Long getId() { return id; }
    public String getTitle() { return title; }
    public String getDescription() { return description; }
    public String getCategory() { return category; }
    public BigDecimal getBudget() { return budget; }
    public String getLocation() { return location; }
    public LocalDate getDeadline() { return deadline; }
    public ProjectStatus getStatus() { return status; }
    public String getClientName() { return clientName; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}