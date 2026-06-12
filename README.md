# GradeMind

AI hỗ trợ giáo viên Toán THCS/THPT chấm bài viết tay.

## Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Node.js HTTP API |
| Frontend | React + Vite + TypeScript + Tailwind CSS |
| AI Agent | LangGraph + LangChain |
| LLM | OpenAI GPT-4o-mini |

## Project Structure

```
├── backend-node/           # Backend Node.js MVP
│   ├── src/               # API, auth, storage, grading pipeline
│   ├── data/              # Local JSON database
│   └── uploads/           # Local uploaded files
├── src/                    # Legacy FastAPI prototype
├── frontend/              # Frontend (React)
│   ├── src/
│   │   ├── app/          # App Router
│   │   ├── pages/        # Page Components
│   │   ├── components/   # Reusable Components
│   │   ├── services/     # API Client
│   │   ├── hooks/        # Custom Hooks
│   │   ├── types/        # TypeScript Types
│   │   ├── constants/    # App Constants
│   │   ├── utils/        # Utility Functions
│   │   └── styles/       # Global Styles
│   └── ...
├── tests/                 # Test Suite
├── docker-compose.yml     # Docker Orchestration
└── Dockerfile            # Container Build
```

## Quick Start

### Backend

```bash
# Run server
cd backend-node
npm start

# Open API docs
# http://localhost:8000/health
```

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend sẽ chạy tại http://localhost:3000

## Development

### Environment Variables

Tạo file `.env` từ `.env.example`:

```bash
cp .env.example .env
```

Cấu hình các biến môi trường cần thiết:
- `OPENAI_API_KEY` - API key cho GPT-4o-mini
- `DATABASE_URL` - Connection string cho database
- `JWT_SECRET` - Secret key cho JWT tokens

## Features

- **OCR bài viết tay** - Nhận diện chữ viết tay từ ảnh
- **AI chấm điểm** - Tự động chấm theo rubric với AI
- **Annotation** - Đánh dấu lỗi sai trên ảnh bài làm
- **Phúc khảo** - Hệ thống yêu cầu phúc khảo cho học sinh
- **Bảng điểm** - Quản lý và xuất bảng điểm
- **Phân tích lỗi** - Thống kê lỗi sai phổ biến

## License

MIT
