package com.project.skill_connect.config;

import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;

import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.web.SecurityFilterChain;

import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;

import com.project.skill_connect.security.JwtAuthenticationFilter;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;

@Configuration
@EnableMethodSecurity
public class SecurityConfig {
    
    private final JwtAuthenticationFilter jwtAuthenticationFilter;

    public SecurityConfig(JwtAuthenticationFilter jwtAuthenticationFilter) {
        this.jwtAuthenticationFilter = jwtAuthenticationFilter;
    }

    @Bean 
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public SecurityFilterChain securityFilterChain(HttpSecurity http) throws Exception {

        http
            .csrf(csrf -> csrf.disable())
            .sessionManagement(session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .addFilterBefore(jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
           .authorizeHttpRequests(auth -> auth
            // Public frontend pages and static resources
            .requestMatchers(
                "/",
                "/index.html",
                "/login.html",
                "/register.html",
                "/jobs.html",
                "/job-details.html",
                "/freelancer-dashboard.html",
                "/recruiter-dashboard.html",
                "/admin-dashboard.html",
                "/admin-users.html",
                "/admin-jobs.html",
                "/profile.html",
                "/projects.html",
                "/client-dashboard.html",
                "/freelancers.html",
                "/freelancer-profile.html",
                "/notifications.html",
                "/css/**",
                "/js/**",
                "/images/**",
                "/favicon.ico"
            ).permitAll()
            // Swagger documentation - public access
            .requestMatchers(
                "/swagger-ui/**",
                "/swagger-ui.html",
                "/v3/api-docs/**",
                "/v3/api-docs.yaml"
            ).permitAll()

            .requestMatchers("/uploads/**").permitAll()
            .requestMatchers("/api/auth/register", "/api/auth/login", "/error").permitAll()
            .requestMatchers(
                org.springframework.http.HttpMethod.GET,
                "/api/jobs",
                "/api/jobs/**"
            ).permitAll()
            .requestMatchers("/api/users/me").authenticated()
            .requestMatchers(
            org.springframework.http.HttpMethod.GET,
            "/api/users/*"
        ).permitAll()
        .requestMatchers(
            org.springframework.http.HttpMethod.GET,
            "/api/portfolio/freelancer/*"
        ).permitAll()
        .requestMatchers("/api/recruiter/**").authenticated()
        .requestMatchers("/api/admin/**").hasRole("ADMIN")
            .anyRequest().authenticated()
            )
            .exceptionHandling(exception -> exception
                .authenticationEntryPoint((request, response, authException) ->
                    response.sendError(
                        HttpServletResponse.SC_UNAUTHORIZED,
                        "Authentication required"
                    )
                )
            );

        return http.build();
    }
}
