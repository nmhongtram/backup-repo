# GradeMind Backend

Node.js MVP backend using a microservice layout behind one API gateway.

## Services

- `api-gateway` on `http://localhost:8000`: frontend entry point, CORS, JWT verification through Auth Service, rate limiting, routing, and aggregate APIs.
- `auth-service` on `8011`: register, login, JWT issue/verify, current user.
- `user-service` on `8012`: classes, students, enrollments, user profile read-model.
- `rubric-service` on `8013`: rubric CRUD and rubric text parsing.
- `submission-service` on `8014`: exams/assessments, uploads, submission status, SSE, AI grading job trigger.
- `grading-service` on `8015`: grading result review/finalize, gradebook, regrade requests.
- `file-storage-service` on `8016`: local uploaded file serving and presign mock.
- `notification-service` on `8017`: email/SMS/Zalo notification queue mock.
- `payment-service` on `8018`: plans, checkout mock, webhook mock.

The frontend still calls `/api/...`; the gateway strips `/api` and forwards internally.

## Run

```bash
cd backend-node
npm start
```

Health checks:

```bash
curl http://localhost:8000/gateway/health
curl http://localhost:8000/health
```

Docker:

```bash
copy ..\.env.example ..\.env
docker compose up --build
```

## Databases

Each service owns its own local JSON database for MVP development:

```text
backend-node/data/auth.json
backend-node/data/user.json
backend-node/data/rubric.json
backend-node/data/submission.json
backend-node/data/grading.json
backend-node/data/file-storage.json
backend-node/data/notification.json
backend-node/data/payment.json
```

This keeps service boundaries explicit. In production, replace each JSON store with one database/schema per service.

## AI Providers

Set `ENABLE_REAL_AI=true`, choose `AI_PROVIDER`, then fill the matching key in `.env`.

Supported adapters:

- `openai`
- `azure_openai`
- `anthropic`
- `google` / `gemini`
- `mistral`
- `groq`
- `cohere`
- `deepseek`
- `openrouter`
- `together`

If real AI is disabled or no key is configured, the grading pipeline uses mock OCR/grading so the MVP still runs locally.

## Main MVP Flow

1. Frontend uploads a submission to API Gateway.
2. Gateway verifies JWT through Auth Service and forwards to Submission Service.
3. Submission Service stores metadata and starts the local grading worker.
4. Worker reads rubric/exam/submission data, calls the configured AI provider, and writes grading output to Grading Service DB.
5. Confidence router marks the result as auto-approved, teacher-review, or hold.
6. Frontend reads status through `/api/submissions/:id/status` or SSE `/api/submissions/:id/events`.
7. Teacher reviews/finalizes through Grading Service APIs.
