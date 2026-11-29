package com.project.skill_connect.services;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.Set;
import java.util.UUID;

import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;
import org.springframework.web.multipart.MultipartFile;

import java.io.InputStream;

@Service
public class ImageStorageService {

    private static final String UPLOAD_DIR = "uploads";
    private static final long MAX_FILE_SIZE = 5 * 1024 * 1024;

    private static final Set<String> ALLOWED_TYPES =
            Set.of("image/jpeg", "image/png", "image/webp");

    public String storeImage(MultipartFile file) {

        if (file == null || file.isEmpty()) {
            throw new IllegalArgumentException("Please select an image");
        }

        if (file.getSize() > MAX_FILE_SIZE) {
            throw new IllegalArgumentException(
                    "Image size must not exceed 5 MB");
        }

        if (!ALLOWED_TYPES.contains(file.getContentType())) {
            throw new IllegalArgumentException(
                    "Only JPG, PNG and WEBP images are allowed");
        }

        String extension = StringUtils.getFilenameExtension(
                file.getOriginalFilename());

        if (extension == null ||
                !Set.of("jpg", "jpeg", "png", "webp")
                        .contains(extension.toLowerCase())) {
            throw new IllegalArgumentException("Invalid image extension");
        }

        String fileName = UUID.randomUUID() + "." +
                extension.toLowerCase();

        // Validate actual image file content
        try (InputStream inputStream = file.getInputStream()) {

            byte[] header = inputStream.readNBytes(12);

            if (!isValidImageContent(header, extension.toLowerCase())) {
                throw new IllegalArgumentException(
                        "Invalid image file content");
            }

        } catch (IOException e) {
            throw new RuntimeException("Could not validate image", e);
        }

        try {
            Path uploadPath = Paths.get(UPLOAD_DIR).toAbsolutePath();
            Files.createDirectories(uploadPath);

            Path filePath = uploadPath.resolve(fileName).normalize();

            if (!filePath.startsWith(uploadPath)) {
                throw new IllegalArgumentException("Invalid file path");
            }

            Files.copy(file.getInputStream(), filePath);

            return "/uploads/" + fileName;

        } catch (IOException e) {
            throw new RuntimeException("Could not store image", e);
        }
    }

    private boolean isValidImageContent(byte[] header, String extension) {

        if (header.length < 12) {
            return false;
        }

        // JPEG signature
        boolean isJpeg =
                (header[0] & 0xFF) == 0xFF &&
                (header[1] & 0xFF) == 0xD8 &&
                (header[2] & 0xFF) == 0xFF;

        // PNG signature
        boolean isPng =
                (header[0] & 0xFF) == 0x89 &&
                header[1] == 0x50 &&
                header[2] == 0x4E &&
                header[3] == 0x47;

        // WEBP signature
        boolean isWebp =
                header[0] == 'R' &&
                header[1] == 'I' &&
                header[2] == 'F' &&
                header[3] == 'F' &&
                header[8] == 'W' &&
                header[9] == 'E' &&
                header[10] == 'B' &&
                header[11] == 'P';

        return switch (extension) {
            case "jpg", "jpeg" -> isJpeg;
            case "png" -> isPng;
            case "webp" -> isWebp;
            default -> false;
        };
    }

    // Delete an old uploaded image
    public void deleteImage(String imageUrl) {

        if (imageUrl == null || !imageUrl.startsWith("/uploads/")) {
            return;
        }

        String fileName = imageUrl.substring("/uploads/".length());

        // Prevent directory traversal
        if (fileName.isBlank() ||
                fileName.contains("/") ||
                fileName.contains("\\")) {
            return;
        }

        try {
            Path uploadPath = Paths.get(UPLOAD_DIR)
                    .toAbsolutePath()
                    .normalize();

            Path filePath = uploadPath.resolve(fileName).normalize();

            if (!filePath.startsWith(uploadPath)) {
                return;
            }

            Files.deleteIfExists(filePath);

        } catch (IOException e) {
            throw new RuntimeException("Could not delete old image", e);
        }
    }
}