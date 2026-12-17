# SkillConnect – AI-Powered Job Marketplace & Freelance Hiring Platform

SkillConnect is a full-stack job marketplace and freelance hiring platform built using Java 21, Spring Boot, Spring Security, and MySQL.

The platform connects recruiters, clients, and freelancers through a centralized marketplace. Recruiters can publish job opportunities and manage applications, while clients can post freelance projects, review proposals, and hire freelancers. Freelancers can explore jobs and projects, submit applications and proposals, manage their portfolios, and showcase their professional profiles.

SkillConnect also provides secure JWT authentication, role-based access control, job moderation, profile and resume management, direct freelancer invitations, notifications, administrative dashboards, and **AI-assisted job matching powered by Google Gemini through Spring AI**.

## Key Features

### 1. Authentication & Security
- User registration and login.
- JWT-based authentication.
- Password hashing using BCrypt.
- Stateless authentication with Spring Security.
- Role-based authorization:
  - ADMIN
  - RECRUITER
  - FREELANCER
  - CLIENT
- Restricted administrator registration.
- Protected endpoints and resource ownership checks.

### 2. Job Management
- Recruiters can create, update, and delete job postings.
- Freelancers can browse and search available jobs.
- Pagination and sorting.
- Recruiters can manage only their own job postings.
- Admin approval and rejection of job postings.
- Public job listings display only approved jobs.

### 3. Job Application Management
- Freelancers can apply for available jobs.
- Recruiters can view applicants for their job postings.
- Recruiters can accept or reject applications.
- Duplicate applications are prevented.
- Application status tracking.
- Notifications for application-related activities.

### 4. Freelance Project Management
- Clients can create, update, and delete freelance projects.
- Freelancers can explore available projects.
- Project information includes descriptions, categories, budgets, locations, and deadlines.
- Clients can view proposals submitted for their projects.
- Clients can accept or reject freelancer proposals.
- Accepting a proposal automatically closes the project.
- Other pending proposals are automatically rejected when a proposal is accepted.
- Clients can manually close and reopen projects.
- Projects with an accepted proposal cannot be reopened.

### 5. Freelancer Proposals
- Freelancers can submit proposals for available projects.
- Include a cover letter and proposed budget.
- Track proposal status: PENDING, ACCEPTED, or REJECTED.
- Clients can review proposals and make hiring decisions.
- Proposal-related notifications.

### 6. Freelancer Directory & Invitations
- Recruiters and clients can browse freelancer profiles.
- Search freelancers by relevant information.
- View public freelancer profiles and portfolio information.
- Recruiters can send invitations to freelancers.
- Clients can send work requests to freelancers.
- Freelancers can accept or reject invitations and work requests.
- Invitation status tracking and notifications.

### 7. User Profile & Resume Management
- View and update personal profiles.
- Upload and update profile pictures.
- Maintain freelancer biographies and skills.
- Public freelancer profiles.
- Upload, view, replace, and delete PDF resumes.
- Resume uploads are restricted to PDF files with a maximum size of 5 MB.
- Resume access is restricted to the freelancer, recruiters, and clients according to authorization rules.

### 8. Freelancer Portfolio
- Create, view, update, and delete portfolio projects.
- Add project descriptions and technologies.
- Include project and GitHub links.
- Upload portfolio project images.
- Public freelancer portfolio viewing.
- Ownership-based access control.

### 9. AI-Powered Job Matching
- AI-assisted job matching using Google Gemini.
- Integrated through Spring AI.
- Analyzes job-related information to provide matching insights.
- Helps freelancers understand how their profiles relate to job opportunities.

### 10. Notification System
- Notifications for important platform activities.
- New job application notifications.
- Application acceptance and rejection notifications.
- Job approval and rejection notifications.
- New project proposal notifications.
- Proposal acceptance and rejection notifications.
- Freelancer invitation and work request notifications.
- Read/unread notification management.
- Individual and bulk notification management.

### 11. Dashboards & Administration
- Freelancer dashboard.
- Recruiter dashboard.
- Client dashboard.
- Admin dashboard.
- Recruiter job and application management.
- Client project and proposal management.
- Freelancer application, proposal, and invitation tracking.
- User management with search and filtering.
- User activation and deactivation.
- Job moderation and approval.

### 12. File Upload Management
- Profile picture and portfolio image uploads.
- JPG, PNG, and WEBP image support.
- Maximum image size of 5 MB.
- File type and content validation.
- Unique filenames to avoid collisions.
- Automatic cleanup of replaced and deleted images.
- Separate PDF resume upload and validation.

## Technology Stack

| Technology | Purpose |
|---|---|
| Java 21 | Programming language |
| Spring Boot 4.1.1 | Backend application framework |
| Spring MVC | Web and REST API development |
| Spring Security | Authentication and authorization |
| JWT | Token-based authentication |
| BCrypt | Password hashing |
| Spring Data JPA | Database operations |
| Hibernate | ORM implementation |
| MySQL 8 | Relational database |
| Maven | Dependency management and build |
| Spring AI | AI integration |
| Google Gemini API | AI-powered job matching |
| REST APIs | Client-server communication |
| Jakarta Bean Validation | Request validation |
| HTML5, CSS3, JavaScript | Frontend development |
| Bootstrap 5 | Responsive frontend UI |
| Swagger / OpenAPI | API documentation |
| Git & GitHub | Version control |

## Project Architecture

SkillConnect follows a layered architecture that separates application responsibilities.

```text
SkillConnect/
├── src/
│   ├── main/
│   │   ├── java/com/project/skill_connect/
│   │   │   ├── config/          # Application configuration
│   │   │   ├── controllers/     # REST API endpoints
│   │   │   ├── dto/             # Request and response objects
│   │   │   ├── entities/        # JPA entities
│   │   │   ├── exceptions/      # Custom exceptions and handlers
│   │   │   ├── repositories/    # Database access layer
│   │   │   ├── security/        # JWT and security components
│   │   │   └── services/        # Business logic
│   │   │
│   │   └── resources/
│   │       ├── static/          # HTML, CSS and JavaScript
│   │       └── application.properties
│   │
│   └── test/
│       └── java/                # Automated tests
│
├── uploads/                     # Local uploaded images
├── resumes/                     # Local uploaded resumes
├── mvnw
├── mvnw.cmd
└── pom.xml
```

## Getting Started

### Prerequisites

Install the following:

- Java JDK 21
- MySQL 8.0 or compatible version
- Git
- Google Gemini API key for AI job matching

### 1. Clone the Repository

```bash
git clone https://github.com/ashutoshrajak78/SkillConnect.git
```

Navigate into the project directory:

```bash
cd SkillConnect
```

### 2. Create the MySQL Database

Open MySQL and execute:

```sql
CREATE DATABASE skill_connect;
```

### 3. Configure Environment Variables

The application reads database credentials, JWT configuration, and the Gemini API key from environment variables.

For Windows PowerShell:

```powershell
$env:DB_URL = "jdbc:mysql://localhost:3306/skill_connect"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "your_mysql_password"

$env:JWT_SECRET = "your_secure_jwt_secret"
$env:JWT_EXPIRATION = "86400000"

$env:GOOGLE_API_KEY = "your_google_gemini_api_key"
```

Replace the example values with your actual configuration.

**Important:**
- Never commit database passwords, JWT secrets, or API keys to GitHub.
- Use a strong JWT secret.
- Configure the Gemini API key to enable AI job matching.

### 4. Run the Application

On Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

On Linux/macOS:

```bash
./mvnw spring-boot:run
```

Once the application starts, open:

```text
http://localhost:8080
```

### 5. Access API Documentation

Swagger UI:

```text
http://localhost:8080/swagger-ui/index.html
```

Protected endpoints require a valid JWT access token.

Include the token in the request header:

```http
Authorization: Bearer <your_jwt_token>
```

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

The project has successfully passed 60 automated tests in the development environment. Run the test command above to verify the current codebase.

To package the application:

```bash
.\mvnw.cmd package
```

## API Modules

| Module | Functionality |
|---|---|
| Authentication | User registration and login |
| Users | Profile management, freelancer directory, and resume uploads |
| Jobs | Job creation, management, search, and moderation |
| Applications | Job applications and status management |
| Projects | Freelance project creation and management |
| Proposals | Freelancer proposals and client hiring decisions |
| Freelancer Invitations | Recruiter invitations and client work requests |
| Portfolio | Freelancer portfolio management |
| Notifications | Notification retrieval and read status |
| AI | Gemini-powered job matching |
| Recruiter Dashboard | Recruiter-specific management |
| Client Dashboard | Project and proposal management |
| Admin Dashboard | Platform administration |
| Admin Users | User management |

## Security Considerations

- Passwords are stored using BCrypt hashing.
- JWT-based stateless authentication.
- Role-based access control.
- Ownership checks for user-managed resources.
- Request validation.
- Restricted administrator registration.
- Validation of uploaded image and resume files.
- Controlled access to freelancer resumes.
- Environment-based configuration for sensitive credentials.
- Uploaded files are excluded from Git tracking.

## Deployment Considerations

The application uses local file storage for uploaded images and resumes during development.

For production deployment, configure:

- A production MySQL database.
- Environment variables for all credentials and API keys.
- Persistent storage or cloud-based storage for uploaded files.
- Secure access to uploaded resumes and images.
- Production-ready database schema migration.
- Appropriate CORS and server configuration.

Cloud deployment and production storage configuration should be completed and verified before treating the application as production-ready.

## Future Improvements

- Cloud-based image and resume storage.
- Production deployment.
- Additional automated integration and end-to-end tests.
- More advanced AI-powered recommendations.
- Enhanced search and filtering capabilities.

## Author

**Ashutosh Rajak**

B.Tech – Computer Science and Engineering

- GitHub: https://github.com/ashutoshrajak78
- LinkedIn: https://www.linkedin.com/in/ashutosh-rajak-3176a6209/

---

If you find this project interesting, feel free to explore the repository!