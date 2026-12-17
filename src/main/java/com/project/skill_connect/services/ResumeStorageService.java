package com.project.skill_connect.services;

import java.io.IOException;
import java.io.InputStream;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

@Service
public class ResumeStorageService {

    private static final String RESUME_DIR = "resumes";

    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    public String storeResume(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select a resume");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "Resume size must not exceed 5 MB");
        }

        String originalFilename = StringUtils.cleanPath(
                file.getOriginalFilename() == null
                        ? ""
                        : file.getOriginalFilename());

        String extension = StringUtils.getFilenameExtension(originalFilename);

        if (extension == null || !extension.equalsIgnoreCase("pdf")) {
            throw new IllegalArgumentException(
                    "Only PDF resumes are allowed");
        }

        // Validate actual PDF file signature
        try (InputStream inputStream = file.getInputStream()) {

            byte[] header = inputStream.readNBytes(5);

            if (!isValidPdfContent(header)) {
                throw new IllegalArgumentException(
                        "Invalid PDF file content");
            }

        } catch (IOException e) {
            throw new RuntimeException(
                    "Could not validate resume", e);
        }

        String storedFilename = UUID.randomUUID() + ".pdf";

        try {

            Path uploadPath = Paths.get(RESUME_DIR)
                    .toAbsolutePath()
                    .normalize();

            Files.createDirectories(uploadPath);

            Path filePath = uploadPath.resolve(storedFilename)
                    .normalize();

            if (!filePath.startsWith(uploadPath)) {
                throw new IllegalArgumentException("Invalid file path");
            }

            Files.copy(file.getInputStream(), filePath,
                    StandardCopyOption.REPLACE_EXISTING);

            return storedFilename;

        } catch (IOException e) {
            throw new RuntimeException(
                    "Could not store resume", e);
        }
    }

    private boolean isValidPdfContent(byte[] header) {

        return header.length == 5 &&
                header[0] == '%' &&
                header[1] == 'P' &&
                header[2] == 'D' &&
                header[3] == 'F' &&
                header[4] == '-';
    }

    public Path getResumePath(String filename) {

        if (filename == null ||
                filename.isBlank() ||
                !filename.matches("[a-fA-F0-9-]+\\.pdf")) {

            throw new IllegalArgumentException("Invalid resume filename");
        }

        Path resumePath = Paths.get(RESUME_DIR)
                .toAbsolutePath()
                .normalize();

        Path filePath = resumePath.resolve(filename).normalize();

        if (!filePath.startsWith(resumePath)) {
            throw new IllegalArgumentException("Invalid file path");
        }

        return filePath;
    }

    public void deleteResume(String filename) {

        if (filename == null || filename.isBlank()) {
            return;
        }

        try {

            Path filePath = getResumePath(filename);

            Files.deleteIfExists(filePath);

        } catch (IOException e) {

            throw new RuntimeException(
                    "Could not delete resume", e);
        }
    }
}
