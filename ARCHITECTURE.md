# GradeMind Microservice Architecture

## Overview

The MVP backend uses an API Gateway plus domain services. The gateway is responsible for frontend traffic, JWT verification, rate limiting, routing, and aggregate APIs. Each service owns its own data store.

## Diagram

```mermaid
graph TB
    FE[Client / Frontend] --> GW[API Gateway]

    GW --> AUTH[Auth Service]
    GW --> USER[User Service]
    GW --> RUBRIC[Rubric Service]
    GW --> SUB[Submission Service]
    GW --> GRADING[Grading Service]
    GW --> FILES[File Storage Service]
    GW --> NOTI[Notification Service]
    GW --> PAY[Payment Service]

    AUTH --> AUTHDB[(auth DB)]
    USER --> USERDB[(user DB)]
    RUBRIC --> RUBRICDB[(rubric DB)]
    SUB --> SUBDB[(submission DB)]
    GRADING --> GRADINGDB[(grading DB)]
    FILES --> OBJ[(object storage)]
    NOTI --> NOTIDB[(notification DB)]
    PAY --> PAYDB[(payment DB)]

    SUB --> QUEUE[Async grading worker / queue]
    QUEUE --> AI[External AI Providers]
    QUEUE --> GRADINGDB
    QUEUE --> SUBDB
```

## Gateway Responsibilities

- Receive all frontend requests.
- Verify JWT by calling Auth Service.
- Inject internal user context headers for downstream services.
- Apply request rate limiting.
- Route requests to the correct service.
- Expose aggregate APIs such as `/api/me/bootstrap`.

## Service Boundaries

- Auth Service: users, password hashes, JWT issue/verify.
- User Service: classes, students, enrollments.
- Rubric Service: rubric CRUD and parser.
- Submission Service: exams, submissions, upload lifecycle, status/SSE, grading job trigger.
- Grading Service: AI grading results, teacher finalize, gradebook, regrade requests.
- File Storage Service: local upload serving now, S3-compatible boundary later.
- Notification Service: email/SMS/Zalo queue boundary.
- Payment Service: plans, checkout, webhook boundary.

## Data Strategy

MVP local development uses one JSON file per service under `backend-node/data/`. Production should replace these with independent databases or schemas per service.

Read-model access between local JSON files is used only to keep the MVP lightweight. The service ownership boundary is still reflected by which service writes each dataset.
