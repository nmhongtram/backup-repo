# GradeMind

AI-assisted grading MVP for handwritten math submissions.

## Current Architecture

The backend is a Node.js microservice MVP behind an API Gateway:

```text
Frontend
  -> API Gateway
    -> Auth Service
    -> User Service
    -> Rubric Service
    -> Submission Service
    -> Grading Service
    -> File Storage Service
    -> Notification Service
    -> Payment Service
```

Each service owns a separate local JSON database under `backend-node/data/` for MVP development. The gateway is the only public backend entry point.

## Run Backend

```bash
copy .env.example .env
cd backend-node
npm start
```

Gateway health:

```bash
curl http://localhost:8000/gateway/health
```

## Run Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs on `http://localhost:3000` and calls the backend through `/api/...`.

## Docker

```bash
copy .env.example .env
docker compose up --build
```

## AI Providers

The grading pipeline supports `openai`, `azure_openai`, `anthropic`, `google`/`gemini`, `mistral`, `groq`, `cohere`, `deepseek`, `openrouter`, and `together`.

Keep `ENABLE_REAL_AI=false` for local mock grading. Set `ENABLE_REAL_AI=true` and fill provider keys when you want real external API calls.
