package com.project.skill_connect.dto;

public class PublicFreelancerProfileResponse {

    private Long id;
    private String name;
    private String bio;
    private String skills;
    private String profilePicture;
    private boolean hasResume;

    public PublicFreelancerProfileResponse(
            Long id,
            String name,
            String bio,
            String skills,
            String profilePicture,
            boolean hasResume) {

        this.id = id;
        this.name = name;
        this.bio = bio;
        this.skills = skills;
        this.profilePicture = profilePicture;
        this.hasResume = hasResume;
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