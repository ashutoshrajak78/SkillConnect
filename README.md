# SkillConnect – Job Marketplace & Freelance Hiring Platform

SkillConnect is a backend REST API application built with Java and Spring Boot that connects recruiters, freelancers, and clients through a centralized job marketplace.

The platform enables recruiters to publish and manage job opportunities, freelancers to discover and apply for jobs, and clients to connect with skilled professionals. It also provides role-based access control, portfolio management, notifications, and administrative tools.

## Key Features

### 1. Authentication & Security
- User registration and login.
- JWT-based authentication.
- Password encryption using BCrypt.
- Stateless authentication with Spring Security.
- Role-based authorization.
- Public registration for permitted user roles, with ADMIN registration restricted.

### 2. Job Management
- Create, update, and delete job postings.
- Browse and search available jobs.
- Pagination and sorting.
- Recruiters can manage their own job postings.
- Admin approval and rejection of job postings.
- Public job listings display approved jobs.

### 3. Job Application Management
- Freelancers can apply for available jobs.
- Recruiters can view applicants for their job postings.
- Recruiters can update application statuses.
- Duplicate applications are prevented.

### 4. User Profile Management
- View and update personal profiles.
- Upload and update profile pictures.
- Public freelancer profiles.

### 5. Freelancer Portfolio
- Create, view, update, and delete portfolio projects.
- Add project descriptions, technologies, project links, and GitHub links.
- Upload portfolio project images.
- Public freelancer portfolio viewing.
- Ownership-based access control.

### 6. Dashboards
- Recruiter dashboard for managing job postings and applications.
- Admin dashboard for platform management.
- User management with search, filtering, activation, and deactivation.
- Job moderation.

### 7. Notification System
- Notifications for important platform activities.
- New application notifications.
- Application acceptance and rejection notifications.
- Job approval and rejection notifications.
- Read/unread notification management.

### 8. Image Upload Management
- Profile picture and portfolio image uploads.
- JPG, PNG, and WEBP support.
- Maximum image size of 5 MB.
- File type and content validation.
- Unique filenames to avoid collisions.
- Automatic cleanup of replaced and deleted images.

## Technology Stack

| Technology | Purpose |
|---|---|
| Java 21 | Programming language |
| Spring Boot 4.1.1 | Backend application framework |
| Spring Security | Authentication and authorization |
| JWT | Token-based authentication |
| Spring Data JPA | Database operations |
| Hibernate | ORM |
| MySQL | Relational database |
| Maven | Dependency management and build |
| REST APIs | Client-server communication |
| Jakarta Bean Validation | Request validation |
| BCrypt | Password hashing |

## Project Structure

```text
src/
├── main/
│   ├── java/com/project/skill_connect/
│   │   ├── config/          # Application configuration
│   │   ├── controllers/     # REST API endpoints
│   │   ├── dto/             # Request and response objects
│   │   ├── entities/        # JPA entities
│   │   ├── exceptions/      # Custom exceptions and handlers
│   │   ├── repositories/    # Database access layer
│   │   ├── security/        # JWT and security components
│   │   └── services/        # Business logic
│   │
│   └── resources/
│       └── application.properties
│
└── test/
    └── java/                # Automated tests
```

## Getting Started

### Prerequisites

Install the following:

- Java JDK 21
- MySQL 8.0 or compatible version
- Git

### 1. Clone the repository

```bash
git clone https://github.com/ashutoshrajak78/SkillConnect.git
```

Navigate into the project:

```bash
cd SkillConnect
```

### 2. Create the MySQL database

Open MySQL and execute:

```sql
CREATE DATABASE skill_connect;
```

### 3. Configure environment variables

The application reads database credentials and the JWT secret from environment variables.

For Windows PowerShell:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/skill_connect"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"
$env:JWT_SECRET = "your_jwt_secret"
```

Replace the example values with your actual configuration.

**Important:** Never commit real database passwords or JWT secrets to GitHub.

### 4. Run the application

On Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

On Linux/macOS:

```bash
./mvnw spring-boot:run
```

The application will start using the configured database connection.

## Running Tests

Run the automated test suite:

**Windows:**

```powershell
.\mvnw.cmd test
```

**Linux/macOS:**

```bash
./mvnw test
```

The project has successfully passed 60 automated tests in the development environment.

## API Overview

The application exposes REST APIs for the following modules:

| Module | Functionality |
|---|---|
| Authentication | Registration and login |
| Users | Profile management and image uploads |
| Jobs | Job creation, management, search, and moderation |
| Applications | Job applications and status management |
| Portfolio | Freelancer portfolio management |
| Notifications | Notification retrieval and read status |
| Recruiter Dashboard | Recruiter-specific statistics |
| Admin Dashboard | Platform administration |
| Admin Users | User management and role control |

### Authentication

Protected endpoints require a valid JWT access token.

Include the token in the request header:

```http
Authorization: Bearer <your_jwt_token>
```

Public endpoints and role-restricted endpoints follow the application's Spring Security configuration.

## Security Considerations

- Passwords are stored using BCrypt hashing.
- JWT-based stateless authentication.
- Role-based access control.
- Ownership checks for user-managed resources.
- Request validation.
- Restricted public administrator registration.
- Validation of uploaded image types, extensions, and file sizes.
- Environment-based configuration for sensitive credentials.

## Future Improvements

Potential enhancements include:

- Frontend integration.
- Cloud-based image storage.
- API documentation using Swagger/OpenAPI.
- Application deployment.
- Additional automated integration tests.

## Author

**Ashutosh Rajak**

B.Tech – Computer Science and Engineering

GitHub: https://github.com/ashutoshrajak78

LinkedIn: https://www.linkedin.com/in/ashutosh-rajak-3176a6209/

---

If you find this project interesting, feel free to explore the repository.