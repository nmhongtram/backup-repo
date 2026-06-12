# GradeMind

> **AI-Assisted Intelligent Grading System for Handwritten Math Submissions**

GradeMind is a comprehensive platform that leverages AI and microservice architecture to automate the grading of handwritten mathematics submissions. The system combines a modern React frontend with a scalable backend powered by Node.js microservices and Python AI agents.

## Table of Contents

- [Features](#features)
- [System Architecture](#system-architecture)
- [Technology Stack](#technology-stack)
- [Prerequisites](#prerequisites)
- [Installation & Setup](#installation--setup)
- [Running Locally](#running-locally)
- [Docker Deployment](#docker-deployment)
- [API Gateway](#api-gateway)
- [AI Providers](#ai-providers)
- [Project Structure](#project-structure)
- [Environment Configuration](#environment-configuration)

## Features

- 🤖 **AI-Powered Grading**: Intelligent automated grading using multiple AI providers
- 📱 **Microservice Architecture**: Scalable, maintainable service-oriented design
- 👥 **Multi-role Support**: Teachers, students, administrators, and graders
- 📊 **Rubric Management**: Flexible grading rubrics with customizable criteria
- 📝 **Submission Handling**: Efficient file upload and processing pipeline
- 🔐 **Secure Authentication**: JWT-based authentication and authorization
- 💬 **Notifications**: Real-time updates via email, SMS, or Zalo
- 💳 **Payment Integration**: Built-in payment and subscription management
- 🌐 **Multi-Cloud Support**: Containerized and cloud-ready

## System Architecture

GradeMind follows a **microservice architecture pattern** with an API Gateway serving as the single entry point for all client requests.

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

    SUB --> QUEUE[Async Grading Worker / Queue]
    QUEUE --> AI[External AI Providers]
    QUEUE --> GRADINGDB
    QUEUE --> SUBDB
```

### Key Components

| Service | Responsibility |
|---------|-----------------|
| **API Gateway** | JWT verification, rate limiting, request routing, aggregate APIs |
| **Auth Service** | User authentication, password hashing, JWT token management |
| **User Service** | User profiles, classes, student enrollments, role management |
| **Rubric Service** | Rubric CRUD operations, criteria parsing and validation |
| **Submission Service** | Exam management, submission lifecycle, file uploads, grading triggers |
| **Grading Service** | AI grading results, teacher finalization, gradebook management, regrading |
| **File Storage Service** | File upload/download management, local storage with S3 boundary |
| **Notification Service** | Email, SMS, and Zalo message queuing and delivery |
| **Payment Service** | Subscription plans, payment processing, webhook handling |

## Technology Stack

### Frontend
- **Framework**: React 18.3.1
- **Language**: TypeScript 5.6.2
- **Build Tool**: Vite 5.4.9
- **Styling**: Tailwind CSS 3.4.14
- **HTTP Client**: Axios 1.7.7
- **Router**: React Router DOM 6.26.2
- **Icons**: Lucide React 0.453.0

### Backend (Node.js)
- **Runtime**: Node.js ≥20
- **Architecture**: Microservices + API Gateway
- **Database**: JSON files (MVP) / Production-ready for SQL/NoSQL

### Python AI Engine
- **Framework**: FastAPI 0.115.0
- **ASGI Server**: Uvicorn 0.34.0
- **AI**: LangChain 0.3.0, LangGraph 0.2.0
- **Validation**: Pydantic 2.10.0
- **Configuration**: Python Dotenv 1.0.0

### DevOps & Deployment
- **Containerization**: Docker, Docker Compose
- **Code Quality**: Ruff, ESLint
- **Testing**: pytest, pytest-asyncio

## Prerequisites

### System Requirements
- **Node.js**: ≥20.0.0
- **Python**: ≥3.10
- **Docker** (optional): ≥20.10
- **npm or yarn**: Latest stable version

### Optional
- **AI API Keys**: OpenAI, Azure OpenAI, Anthropic, Google Gemini, Mistral, Groq, Cohere, DeepSeek, OpenRouter, or Together

## Installation & Setup

### 1. Clone the Repository

```bash
git clone <repository-url>
cd C2-App-063
```

### 2. Configure Environment Variables

```bash
# Windows
copy .env.example .env

# Linux/macOS
cp .env.example .env
```

Edit `.env` and set your configuration:

```env
# Backend Configuration
NODE_ENV=development
PORT=8000
GATEWAY_PORT=8000

# Python AI Service
PYTHON_SERVICE_URL=http://localhost:8001

# AI Provider (choose one)
AI_PROVIDER=openai
OPENAI_API_KEY=your_key_here

# Optional: Enable real AI grading
ENABLE_REAL_AI=false
```

## Running Locally

### Option 1: Run All Services (Recommended for Development)

#### Windows (PowerShell)

```powershell
# Terminal 1: Backend Node.js services
cd backend-node
npm install
npm start

# Terminal 2: Frontend React
cd frontend
npm install
npm run dev

# Terminal 3: Python AI service (optional)
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
python src/main.py
```

#### Linux/macOS (Bash)

```bash
# Terminal 1: Backend Node.js services
cd backend-node
npm install
npm start

# Terminal 2: Frontend React
cd frontend
npm install
npm run dev

# Terminal 3: Python AI service (optional)
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
python src/main.py
```

### Option 2: Development Mode with Watch

```bash
# Backend - auto-reload on file changes
cd backend-node
npm run dev

# Frontend - Vite dev server with HMR
cd frontend
npm run dev
```

### Verify Services

```bash
# Check API Gateway health
curl http://localhost:8000/gateway/health

# Frontend is available at
http://localhost:3000

# Backend API base
http://localhost:8000/api
```

## Docker Deployment

### Build and Run with Docker Compose

```bash
# Windows
copy .env.example .env

# Linux/macOS
cp .env.example .env

# Start all services
docker compose up --build

# Run in background
docker compose up -d --build

# View logs
docker compose logs -f

# Stop services
docker compose down
```

### Services Exposed

- **Frontend**: http://localhost:3000
- **API Gateway**: http://localhost:8000
- **Python Service**: http://localhost:8001

## API Gateway

The API Gateway is the single entry point for all frontend requests. It handles:

### Request Flow
1. **Authentication**: Verifies JWT tokens with Auth Service
2. **Authorization**: Injects user context headers
3. **Rate Limiting**: Enforces request rate limits per user
4. **Routing**: Routes requests to appropriate microservices
5. **Aggregation**: Provides composite endpoints (e.g., `/api/me/bootstrap`)

### Health Check

```bash
curl http://localhost:8000/gateway/health
```

### Example API Endpoints

```bash
# Authentication
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout

# User Management
GET    /api/users/me
PUT    /api/users/me

# Classes & Enrollment
GET    /api/classes
POST   /api/classes
POST   /api/classes/:id/enroll

# Submissions
POST   /api/submissions
GET    /api/submissions/:id
POST   /api/submissions/:id/grade

# Grading Results
GET    /api/grades
GET    /api/gradebook/:classId

# Rubrics
GET    /api/rubrics
POST   /api/rubrics
```

## AI Providers

GradeMind supports multiple AI providers for intelligent grading. Configure one via environment variables:

### Supported Providers

| Provider | ENV Variable | Notes |
|----------|--------------|-------|
| OpenAI | `OPENAI_API_KEY` | GPT-4, GPT-3.5-Turbo |
| Azure OpenAI | `AZURE_OPENAI_API_KEY` | Enterprise deployment |
| Anthropic | `ANTHROPIC_API_KEY` | Claude models |
| Google Gemini | `GOOGLE_API_KEY` | Gemini Pro |
| Mistral | `MISTRAL_API_KEY` | Mistral AI |
| Groq | `GROQ_API_KEY` | High-speed inference |
| Cohere | `COHERE_API_KEY` | Cohere models |
| DeepSeek | `DEEPSEEK_API_KEY` | DeepSeek models |
| OpenRouter | `OPENROUTER_API_KEY` | Multi-model routing |
| Together | `TOGETHER_API_KEY` | Together AI |

### Local Development (Mock Grading)

Keep `ENABLE_REAL_AI=false` to use mock grading without API calls. This is perfect for development and testing.

```env
ENABLE_REAL_AI=false
```

### Production (Real Grading)

Set `ENABLE_REAL_AI=true` and configure your AI provider:

```env
ENABLE_REAL_AI=true
AI_PROVIDER=openai
OPENAI_API_KEY=sk-...
```

## Project Structure

```
C2-App-063/
├── frontend/                    # React TypeScript frontend
│   ├── src/
│   │   ├── components/         # Reusable React components
│   │   ├── pages/              # Page components
│   │   ├── services/           # API service clients
│   │   ├── hooks/              # Custom React hooks
│   │   └── types/              # TypeScript type definitions
│   ├── package.json
│   └── vite.config.ts
│
├── backend-node/               # Node.js microservices
│   ├── src/
│   │   ├── gateway.js          # API Gateway entry point
│   │   ├── micro.js            # Microservices entry point
│   │   ├── config/             # Configuration files
│   │   ├── domain/             # Domain models
│   │   ├── services/           # Service implementations
│   │   └── lib/                # Utility libraries
│   ├── data/                   # JSON databases (MVP)
│   ├── package.json
│   └── README.md
│
├── src/                        # Python AI service
│   ├── main.py                 # FastAPI application
│   ├── config.py               # Configuration
│   ├── agents/                 # LangGraph AI agents
│   ├── api/                    # API route handlers
│   ├── models/                 # Data models
│   └── services/               # Business logic
│
├── tests/                      # Test suites
│   ├── test_api/              # API tests
│   └── test_agents/           # Agent tests
│
├── scripts/                    # Utility scripts
├── docs/                       # Documentation
├── docker-compose.yml
├── Dockerfile
├── requirements.txt            # Python dependencies
└── README.md                   # This file
```

## Environment Configuration

### Key Environment Variables

```env
# Node.js Backend
NODE_ENV=development              # development, staging, production
PORT=8000                         # API Gateway port
GATEWAY_PORT=8000                # Gateway service port

# Python Service
PYTHON_SERVICE_URL=http://localhost:8001
PYTHON_SERVICE_PORT=8001

# Database (MVP uses JSON files)
DB_TYPE=json                      # json, postgres, mongodb
# DB_HOST=localhost
# DB_PORT=5432

# Authentication
JWT_SECRET=your_jwt_secret_key_here
JWT_EXPIRY=24h

# AI Configuration
AI_PROVIDER=openai                # see AI Providers section
ENABLE_REAL_AI=false              # toggle mock vs real grading

# File Storage
STORAGE_TYPE=local                # local, s3, azure-blob
UPLOAD_DIR=./backend-node/uploads

# Notifications
NOTIFICATION_PROVIDER=email       # email, sms, zalo
# SMTP_HOST=
# SMTP_PORT=

# External Services
OPENAI_API_KEY=                   # if using OpenAI
ANTHROPIC_API_KEY=               # if using Anthropic
# ... other provider keys
```

## Next Steps

### For Developers

1. Review [ARCHITECTURE.md](ARCHITECTURE.md) for detailed system design
2. Check service-specific README files in `backend-node/`
3. Read the [documentation guide](docs/guide/) for API details

### For Deployment

1. Configure production environment variables
2. Set up database (PostgreSQL recommended)
3. Configure file storage (S3 or Azure Blob)
4. Set up CI/CD pipeline
5. Configure AI provider credentials

### For Contributors

1. Fork the repository
2. Create a feature branch
3. Follow the coding standards in [docs/code-style/](docs/code-style/)
4. Write tests for new features
5. Submit a pull request

## Support & Documentation

- **Architecture Details**: See [ARCHITECTURE.md](ARCHITECTURE.md)
- **API Documentation**: Available at `http://localhost:8000/api/docs` (when running)
- **Guides**: Check [docs/guide/](docs/guide/) for tutorials
- **Troubleshooting**: See [docs/guide/troubleshooting.md](docs/guide/troubleshooting.md)

## License

See LICENSE file for details.

---

**Last Updated**: 2026-06-12
