# GradeMind

GradeMind là web app hỗ trợ giáo viên Toán THCS/THPT chấm bài viết tay với AI. Repo hiện có backend FastAPI trong `src/` và frontend React/Vite tách riêng trong `frontend/`.

## Tổng Quan

| Hạng mục | Công nghệ |
| --- | --- |
| Frontend | Vite, React 18, TypeScript, React Router, Tailwind CSS, lucide-react |
| Backend | FastAPI, Uvicorn, Pydantic |
| AI agent | LangGraph, LangChain |
| LLM | OpenAI qua `langchain-openai` |
| Test | Pytest, HTTPX, Pytest Asyncio |

## Chạy Backend

```bash
python -m venv venv
```

Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
copy .env.example .env
pip install -r requirements.txt
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

Linux/macOS:

```bash
source venv/bin/activate
cp .env.example .env
pip install -r requirements.txt
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

Backend:

- Health check: `http://localhost:8000/health`
- Swagger UI: `http://localhost:8000/docs`
- API prefix: `http://localhost:8000/api/v1`

## Chạy Frontend

```bash
cd frontend
npm install
npm run dev
```

Frontend mặc định chạy tại:

```text
http://localhost:5173
```

Build production:

```bash
cd frontend
npm run build
```

Nếu cần cấu hình API URL:

```bash
cd frontend
copy .env.example .env
```

```env
VITE_API_URL=http://localhost:8000/api/v1
```

Hiện frontend đang dùng mock data trong `frontend/src/data/mockData.ts`, chưa gọi API thật.

## Route Frontend

### Auth

| Route | Mục đích |
| --- | --- |
| `/login` | Đăng nhập |
| `/register` | Đăng ký |

### Giáo viên

| Route | Mục đích |
| --- | --- |
| `/teacher/dashboard` | Dashboard tổng quan |
| `/teacher/classes` | Quản lý lớp học |
| `/teacher/tests/new` | Tạo bài kiểm tra, nhập đề, lời giải mẫu và tiêu chí chấm |
| `/teacher/tests/:testId/upload` | Upload ảnh/PDF bài làm học sinh |
| `/teacher/submissions/:submissionId/ocr-review` | Kiểm tra và sửa OCR |
| `/teacher/submissions/:submissionId/grading` | Grading Editor với ảnh, annotation và panel chấm điểm |
| `/teacher/gradebook` | Sổ điểm, export và publish kết quả |
| `/teacher/analytics` | Phân tích lỗi phổ biến |
| `/teacher/regrade-requests` | Hàng đợi yêu cầu phúc khảo |

### Học sinh

| Route | Mục đích |
| --- | --- |
| `/student/dashboard` | Dashboard học sinh |
| `/student/results/:resultId` | Xem điểm, feedback và ảnh bài làm có annotation |
| `/student/regrade/:requestId` | Gửi và theo dõi yêu cầu phúc khảo |

## UI Flow Đã Scaffold

- Giáo viên: login → dashboard → lớp học → tạo bài kiểm tra → nhập đề/lời giải/rubric → upload bài làm → OCR review → grading editor → gradebook → analytics → xử lý phúc khảo.
- Rubric có 2 cách nhập: upload file rubric/đáp án/thang điểm hoặc nhập tiêu chí thủ công.
- Grading Editor có viewer ảnh bài làm bên trái, overlay annotation theo màu, tooltip giải thích lỗi và panel chấm điểm bên phải.
- Reject bài chuyển sang trạng thái `Cần chấm lại` qua modal lý do.
- Học sinh: login → dashboard → xem kết quả đã publish → xem annotation/feedback → gửi phúc khảo theo câu/ý.

## Cấu Trúc Chính

```text
C2-App-063/
|-- src/                  Backend FastAPI, API routes, models, services, agents
|-- frontend/
|   |-- public/
|   |-- src/
|   |   |-- app/          App root và router
|   |   |-- pages/        Auth, teacher, student pages
|   |   |-- components/   Layout, UI primitives, rubric, upload, grading, student
|   |   |-- data/         Mock data tiếng Việt
|   |   |-- services/     API client và mock service stubs
|   |   |-- hooks/
|   |   |-- types/
|   |   |-- constants/
|   |   |-- utils/
|   |   `-- styles/
|   |-- package.json
|   |-- vite.config.ts
|   `-- tailwind.config.js
|-- docs/
|-- tests/
|-- Dockerfile
|-- docker-compose.yml
|-- requirements.txt
`-- README.md
```

## Kiểm Tra

Backend:

```bash
pytest tests/ -v
ruff check src/ tests/
```

Frontend:

```bash
cd frontend
npm run build
```

## Ghi Chú

- Không commit secrets hoặc API keys.
- Backend nghiệp vụ cho class, exam, rubric, submission, grading, gradebook và regrade hiện vẫn ở mức scaffold.
- Frontend đã có service layer để sau này nối API thật mà không cần thay UI lớn.
