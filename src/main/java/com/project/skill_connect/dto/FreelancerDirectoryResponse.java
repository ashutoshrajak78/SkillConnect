package com.project.skill_connect.dto;

import com.project.skill_connect.entities.User;

public class FreelancerDirectoryResponse {

    private Long id;
    private String name;
    private String bio;
    private String skills;
    private String profilePicture;
    private boolean hasResume;

    public FreelancerDirectoryResponse(User user) {
        this.id = user.getId();
        this.name = user.getName();
        this.bio = user.getBio();
        this.skills = user.getSkills();
        this.profilePicture = user.getProfilePicture();
        this.hasResume = user.hasResume();
    }

    public Long getId() {
        return id;
    }

    public String getName() {
        return name;
    }

    public String getBio() {
        return bio;
    }

    public String getSkills() {
        return skills;
    }

    public String getProfilePicture() {
        return profilePicture;
    }

    public boolean isHasResume() {
        return hasResume;
    }
}
