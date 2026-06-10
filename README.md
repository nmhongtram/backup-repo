# C2-App-063 - GradeMind

AI hỗ trợ giáo viên Toán THCS/THPT chấm bài viết tay.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | FastAPI + Uvicorn |
| Frontend | React + Vite + TypeScript + Tailwind CSS |
| AI Agent | LangGraph + LangChain |
| LLM | OpenAI GPT-4o-mini |

## Prerequisites

- Python 3.11+
- Node.js 18+
- OpenAI API Key

## Project Structure

```
C2-App-063/
├── src/                      # Backend (FastAPI)
│   ├── agents/               # LangGraph Agent
│   ├── api/                  # API Routes
│   ├── models/               # Pydantic Schemas
│   ├── services/             # Business Logic
│   ├── config.py             # Configuration
│   └── main.py               # App Entry Point
├── frontend/                 # Frontend (React)
│   ├── src/
│   │   ├── app/             # App Router
│   │   ├── pages/           # Page Components
│   │   ├── components/       # Reusable Components
│   │   ├── services/         # API Client
│   │   ├── hooks/           # Custom Hooks
│   │   ├── types/           # TypeScript Types
│   │   ├── constants/       # App Constants
│   │   ├── utils/           # Utility Functions
│   │   └── styles/          # Global Styles
│   └── package.json
├── tests/                    # Test Suite
├── docs/                     # Documentation
├── docker-compose.yml        # Docker Orchestration
└── Dockerfile               # Container Build
```

## Quick Start

### Backend

```bash
# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env and add your OPENAI_API_KEY

# Run server
uvicorn src.main:app --reload --port 8000
```

API documentation available at: http://localhost:8000/docs

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:3000

## Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `OPENAI_API_KEY` | API key for GPT-4o-mini | Yes |
| `DATABASE_URL` | Database connection string | Yes |
| `JWT_SECRET` | Secret key for JWT tokens | Yes |

## Features

- **OCR bài viết tay** - Nhận diện chữ viết tay từ ảnh
- **AI chấm điểm** - Tự động chấm theo rubric với AI
- **Annotation** - Đánh dấu lỗi sai trên ảnh bài làm
- **Phúc khảo** - Hệ thống yêu cầu phúc khảo cho học sinh
- **Bảng điểm** - Quản lý và xuất bảng điểm
- **Phân tích lỗi** - Thống kê lỗi sai phổ biến

## Docker

```bash
# Build and run with Docker Compose
docker-compose up --build
```

## License

MIT
