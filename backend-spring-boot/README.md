# Minify URL Shortener - Spring Boot 3 + Java 21 Backend

This directory contains the production-ready **Spring Boot 3 + Java 21** refactored backend service.

## Architecture

- **Framework**: Spring Boot 3.2.3 (Java 21)
- **Database**: PostgreSQL / H2 In-Memory with Spring Data JPA
- **Caching**: Spring Data Redis (Cache-Aside Pattern, <1ms latency)
- **Encoding**: Bijective Base62 Algorithm (`0-9a-zA-Z`, 62^6 = 56.8B combinations)
- **Redirection**: HTTP 302 with Asynchronous Telemetry Logging (`@Async`)

## Project Structure

```
backend-spring-boot/
├── pom.xml
├── src/main/resources/
│   └── application.yml
└── src/main/java/com/minify/
    ├── MinifyApplication.java
    ├── controller/
    │   ├── ApiController.java
    │   └── RedirectController.java
    ├── service/
    │   ├── Base62Service.java
    │   └── UrlShortenerService.java
    ├── repository/
    │   └── ShortUrlRepository.java
    ├── entity/
    │   ├── ShortUrl.java
    │   └── ClickLog.java
    └── dto/
        ├── ShortenRequest.java
        └── ShortUrlResponse.java
```

## How to Run with Maven

```bash
cd backend-spring-boot
mvn spring-boot:run
```

Or build the runnable JAR:

```bash
mvn clean package
java -jar target/minify-shortener-backend-1.0.0.jar
```
