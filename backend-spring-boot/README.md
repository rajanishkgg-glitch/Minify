# Minify - Spring Boot 3 & Java 17/21 Backend

This is the enterprise **Java + Spring Boot 3.3** backend implementation for the Minify URL Shortener application.

---

## Architecture & Technology Stack

- **Language**: Java 17 / 21 LTS
- **Framework**: Spring Boot 3.3.3
- **Security & Authentication**:
  - Spring Security 6
  - Spring OAuth2 Client (`spring-boot-starter-oauth2-client`) for Google OAuth 2.0
  - JSON Web Tokens (JJWT 0.12.5) for secure stateless API sessions
- **Persistence & ORM**:
  - Spring Data JPA / Hibernate
  - Embedded H2 database for zero-config local development (`jdbc:h2:mem:minifydb`)
  - PostgreSQL driver configured for production deployment
- **Core Algorithms**:
  - Bijective Base62 encoder/decoder (`0-9a-zA-Z`)
  - BCrypt password hashing for password-protected links
  - High-performance atomic counters and indexing

---

## Directory Structure

```
backend-spring-boot/
├── pom.xml                                 # Maven dependencies & build plugins
├── Dockerfile                              # Multi-stage production container
├── README.md                               # Setup & deployment instructions
└── src/main/
    ├── java/com/minify/
    │   ├── MinifyApplication.java          # Spring Boot main entrypoint
    │   ├── config/
    │   │   └── SecurityConfig.java         # Spring Security & OAuth2 configuration
    │   ├── controller/
    │   │   ├── AuthController.java         # OAuth & session endpoints (/api/auth/*)
    │   │   ├── RedirectController.java     # /{code} redirection engine
    │   │   └── UrlShortenerController.java # Shortening, analytics, links REST API
    │   ├── dto/                            # Request & response data transfer objects
    │   ├── model/                          # JPA entities (ShortLink, ClickLog, User)
    │   ├── repository/                     # Spring Data JPA repositories
    │   ├── security/                       # JWT token provider & authentication filter
    │   └── service/                        # Business logic & Base62 encoding engine
    └── resources/
        └── application.yml                 # Spring Boot configuration & OAuth settings
```

---

## Quick Start & Running Locally

### Prerequisites
- Java Development Kit (JDK) 17 or higher (`javac -version`)
- Apache Maven 3.8+ (`mvn -version`)

### 1. Configure Google OAuth (Optional for Local Testing)
Set your Google OAuth credentials in your environment:
```bash
export GOOGLE_CLIENT_ID="your-client-id.apps.googleusercontent.com"
export GOOGLE_CLIENT_SECRET="your-client-secret"
```
*(If omitted, demo login mode works out-of-the-box without requiring credentials).*

### 2. Build and Run
```bash
cd backend-spring-boot

# Run directly using the Spring Boot Maven plugin:
mvn spring-boot:run
```

The Spring Boot backend will start on **http://localhost:8080**.

### 3. Access H2 In-Memory Database Console
Open: `http://localhost:8080/h2-console`
- JDBC URL: `jdbc:h2:mem:minifydb`
- User Name: `sa`
- Password: *(leave blank)*

---

## REST API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/shorten` | Shorten a new URL (custom alias, tags, password, expiry) |
| `POST` | `/api/shorten/bulk` | Bulk shorten up to 50 URLs in a single request |
| `GET` | `/api/links` | Retrieve links (supports `?filter=my` for user's links) |
| `GET` | `/api/links/{id}` | Get link details |
| `DELETE` | `/api/links/{id}` | Permanently delete a link |
| `PATCH` | `/api/links/{id}/toggle` | Enable or disable a short URL |
| `GET` | `/api/analytics/{id}` | Clicks by date, devices, browsers, referrers, and geo breakdown |
| `GET` | `/api/stats` | Global system metrics (links, clicks, latency) |
| `POST` | `/api/unlock/{code}` | Verify password for protected links |
| `GET` | `/api/auth/me` | Current authenticated Google user profile |
| `GET` | `/{code}` | HTTP 302 redirection with analytics capture |

---

## Running with Docker

Build and run the lightweight multi-stage container:
```bash
docker build -t minify-spring-boot:1.0 .
docker run -p 8080:8080 \
  -e GOOGLE_CLIENT_ID="your-id" \
  -e GOOGLE_CLIENT_SECRET="your-secret" \
  minify-spring-boot:1.0
```
