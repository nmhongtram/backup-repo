# C2-App-063 - GradeMind

> AI hỗ trợ giáo viên Toán THCS/THPT chấm bài viết tay.

GradeMind là ứng dụng web sử dụng AI để hỗ trợ giáo viên Toán chấm bài thi viết tay nhanh chóng và chính xác. Hệ thống kết hợp OCR nhận diện chữ viết tay với AI agent để tự động chấm điểm theo rubric.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | FastAPI + Uvicorn |
| Frontend | React + Vite + TypeScript + Tailwind CSS |
| AI Agent | LangGraph + LangChain |
| LLM | OpenAI GPT-4o-mini |
| Database | PostgreSQL |
| OCR | Tesseract / EasyOCR |

## Features

### Core Features

- **OCR bài viết tay** - Nhận diện chữ viết tay từ ảnh bằng EasyOCR
- **AI chấm điểm** - Tự động chấm theo rubric với GPT-4o-mini
- **Annotation** - Đánh dấu lỗi sai trực tiếp trên ảnh bài làm
- **Phúc khảo** - Hệ thống yêu cầu phúc khảo cho học sinh
- **Bảng điểm** - Quản lý và xuất bảng điểm (Excel/CSV)
- **Phân tích lỗi** - Thống kê lỗi sai phổ biến theo từng dạng bài

### User Roles

| Role | Capabilities |
|------|--------------|
| Admin | Quản lý người dùng, xem thống kê toàn trường |
| Giáo viên | Upload bài chấm, xem kết quả, phúc khảo |
| Học sinh | Xem điểm, yêu cầu phúc khảo |

## Prerequisites

- Python 3.11+
- Node.js 18+
- PostgreSQL 14+ (hoặc dùng Docker)
- OpenAI API Key

## Project Structure

```
C2-App-063/
├── src/                      # Backend (FastAPI)
│   ├── agents/               # LangGraph Agent definitions
│   │   ├── grading_agent.py
│   │   └── nodes.py
│   ├── api/                  # API Routes
│   │   ├── routes/
│   │   └── deps.py
│   ├── models/               # Pydantic Schemas
│   ├── services/             # Business Logic
│   │   ├── ocr_service.py
│   │   ├── grading_service.py
│   │   └── export_service.py
│   ├── config.py             # Configuration (.env)
│   └── main.py               # App Entry Point
├── frontend/                 # Frontend (React)
│   ├── src/
│   │   ├── app/             # App Router (React Router)
│   │   ├── pages/           # Page Components
│   │   │   ├── Dashboard/
│   │   │   ├── Grading/
│   │   │   ├── Review/
│   │   │   └── Settings/
│   │   ├── components/       # Reusable Components
│   │   ├── services/         # API Client (Axios)
│   │   ├── hooks/           # Custom Hooks
│   │   ├── types/           # TypeScript Types
│   │   ├── constants/       # App Constants
│   │   ├── utils/           # Utility Functions
│   │   └── styles/          # Global Styles (Tailwind)
│   └── package.json
├── tests/                    # Test Suite (pytest)
│   ├── unit/
│   └── integration/
├── docs/                     # Documentation
├── docker-compose.yml        # Docker Orchestration
└── Dockerfile               # Container Build
```

## Quick Start

### 1. Clone & Install

```bash
git clone https://github.com/your-org/C2-App-063.git
cd C2-App-063
```

### 2. Backend Setup

```bash
# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Configure environment
cp .env.example .env
# Edit .env with your credentials

# Run database migrations
alembic upgrade head

# Start server
uvicorn src.main:app --reload --port 8000
```

API documentation: http://localhost:8000/docs

### 3. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

Frontend runs at: http://localhost:3000

### 4. Using Make (Alternative)

```bash
# Show all available commands
make help

# Setup project
make setup

# Run all services
make run

# Run tests
make test
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `OPENAI_API_KEY` | API key for GPT-4o-mini | Required |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://localhost:5432/grademind` |
| `JWT_SECRET` | Secret key for JWT tokens | Required |
| `FRONTEND_URL` | Frontend URL for CORS | `http://localhost:3000` |
| `LOG_LEVEL` | Logging level | `INFO` |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/v1/auth/login` | User login |
| `POST` | `/api/v1/auth/register` | User registration |
| `GET` | `/api/v1/exams` | List exams |
| `POST` | `/api/v1/exams` | Create new exam |
| `POST` | `/api/v1/grading/upload` | Upload image for grading |
| `POST` | `/api/v1/grading/submit` | Submit grading result |
| `GET` | `/api/v1/scores/{exam_id}` | Get scores for exam |
| `POST` | `/api/v1/reviews` | Submit review request |

## Docker

```bash
# Build and run all services
docker-compose up --build

# Run in background
docker-compose up -d

# Stop services
docker-compose down

# View logs
docker-compose logs -f
```

Services will be available at:
- Frontend: http://localhost:3000
- Backend: http://localhost:8000
- API Docs: http://localhost:8000/docs

## Development

### Running Tests

```bash
# Backend tests
pytest tests/ -v

# Frontend tests
cd frontend && npm run test

# E2E tests
npm run test:e2e
```

### Code Formatting

```bash
# Python (Ruff)
ruff check .
ruff format .

# TypeScript (Prettier)
cd frontend && npm run format
```

## Contributing

1. Fork repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## License

MIT License - xem [LICENSE](LICENSE) để biết thêm chi tiết.
