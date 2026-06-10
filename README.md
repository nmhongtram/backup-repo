# GradeMind

GradeMind là ứng dụng web hỗ trợ giáo viên Toán THCS/THPT chấm bài viết tay bằng AI. Hệ thống kết hợp frontend React, backend FastAPI và LangGraph agent để tiến tới quy trình: upload bài làm, OCR, chấm theo rubric, gợi ý nhận xét và cho giáo viên duyệt lại trước khi công bố điểm.

## Tổng Quan

| Hạng mục | Công nghệ |
| --- | --- |
| Frontend | React 18, Vite, TypeScript, React Router, Tailwind CSS |
| Backend | FastAPI, Uvicorn, Pydantic |
| AI agent | LangGraph, LangChain |
| LLM | OpenAI qua `langchain-openai` |
| Test | Pytest, HTTPX, Pytest Asyncio |
| Tooling | Ruff, Docker, Docker Compose |

## Chức Năng Mục Tiêu

- Quản lý lớp học, đề kiểm tra và rubric.
- Upload bài làm viết tay của học sinh.
- OCR nội dung từ ảnh hoặc file scan.
- Chấm điểm theo rubric với sự hỗ trợ của AI.
- Gợi ý nhận xét, lỗi sai và mức độ tự tin.
- Cho giáo viên review, chỉnh sửa và xác nhận điểm.
- Công bố kết quả cho học sinh.
- Hỗ trợ phúc khảo và phân tích lỗi sai phổ biến.

## Trạng Thái Hiện Tại

Repo hiện đã có khung đầy đủ cho backend, frontend, agent, service, model, test và Docker.

Đang chạy được:

- `GET /health`
- `GET /api/v1/status`
- `POST /api/v1/chat`
- LangGraph agent mẫu với 2 node: `analyze` và `respond`
- Frontend có sẵn các màn hình chính cho giáo viên và học sinh
- Test backend cho health check, chat validation, status và agent state

Đang ở dạng scaffold hoặc cần hoàn thiện:

- Database và persistence layer
- JWT authentication
- OCR thật từ ảnh/file scan
- API nghiệp vụ cho class, exam, rubric, submission, grading, gradebook, regrade
- Pipeline chấm bài hoàn chỉnh theo rubric
- Kết nối frontend service với backend thật

## Cài Đặt Nhanh

### Backend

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

Sau khi chạy:

- Health check: `http://localhost:8000/health`
- Swagger UI: `http://localhost:8000/docs`
- OpenAPI JSON: `http://localhost:8000/openapi.json`

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Vite thường chạy tại:

```text
http://localhost:5173
```

Nếu frontend cần gọi backend local, tạo `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

## Chạy Bằng Docker

```bash
docker-compose up --build
```

Chạy nền:

```bash
docker-compose up -d
```

Xem log:

```bash
docker-compose logs -f
```

Dừng service:

```bash
docker-compose down
```

Backend chạy tại:

```text
http://localhost:8000
```

## API Hiện Có

### `GET /health`

Response mẫu:

```json
{
  "status": "ok",
  "env": "development"
}
```

### `GET /api/v1/status`

Response mẫu:

```json
{
  "status": "ready",
  "agent": "LangGraph Agent v1.0"
}
```

### `POST /api/v1/chat`

Request:

```json
{
  "message": "Hello"
}
```

Response mẫu:

```json
{
  "response": "...",
  "analysis": "..."
}
```

Nếu `message` rỗng, backend trả validation error `422`.

## Route Frontend

### Auth

| Route | Mục đích |
| --- | --- |
| `/login` | Đăng nhập |
| `/register` | Đăng ký |

### Giáo viên

| Route | Mục đích |
| --- | --- |
| `/dashboard` | Tổng quan |
| `/classes` | Quản lý lớp |
| `/create-test` | Tạo bài kiểm tra |
| `/upload-submissions` | Upload bài làm |
| `/ocr-review` | Kiểm tra kết quả OCR |
| `/grading/:submissionId` | Chấm bài |
| `/gradebook` | Bảng điểm |
| `/mistake-analytics` | Phân tích lỗi sai |
| `/regrade-queue` | Hàng đợi phúc khảo |

### Học sinh

| Route | Mục đích |
| --- | --- |
| `/student/dashboard` | Dashboard học sinh |
| `/student/result/:gradeId` | Chi tiết kết quả |
| `/student/regrade-request` | Gửi yêu cầu phúc khảo |

## Luồng Agent

Agent hiện được khai báo trong `src/agents/graph.py`:

```text
START
  -> analyze
  -> should_continue
  -> respond
  -> END
```

Hướng mở rộng cho pipeline chấm bài:

```text
upload
  -> image_quality_check
  -> ocr
  -> rubric_parse
  -> grading
  -> score_validation
  -> feedback
  -> annotation
  -> teacher_review
```

## Cấu Trúc Thư Mục

```text
C2-App-063/
|-- src/
|   |-- agents/        LangGraph agent, state, nodes, tools
|   |-- api/           FastAPI routers
|   |-- models/        Pydantic models và schema nghiệp vụ
|   |-- services/      Service layer
|   |-- config.py      Cấu hình môi trường
|   `-- main.py        FastAPI app entrypoint
|-- frontend/
|   |-- src/
|   |   |-- app/       App root và routing
|   |   |-- components/
|   |   |-- constants/
|   |   |-- hooks/
|   |   |-- pages/
|   |   |-- services/
|   |   |-- styles/
|   |   |-- types/
|   |   `-- utils/
|   |-- package.json
|   `-- vite.config.ts
|-- tests/             Test backend
|-- docs/              Tài liệu bổ sung
|-- eval/              Kết quả đánh giá/thử nghiệm
|-- presentation/      Tài liệu trình bày
|-- scripts/           Script hỗ trợ
|-- Dockerfile
|-- docker-compose.yml
|-- Makefile
|-- requirements.txt
|-- .env.example
`-- README.md
```

## Test Và Kiểm Tra Code

Backend:

```bash
pytest tests/ -v
ruff check src/ tests/
ruff format src/ tests/
```

Hoặc dùng Makefile:

```bash
make test
make lint
make format
make check
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

Lưu ý: `make typecheck` gọi `mypy src/`, nhưng `mypy` hiện chưa có trong `requirements.txt`.

## Biến Môi Trường Chính

| Biến | Ý nghĩa |
| --- | --- |
| `OPENAI_API_KEY` | API key để gọi OpenAI |
| `DATABASE_URL` | Chuỗi kết nối database |
| `CHROMA_PERSIST_DIR` | Nơi lưu Chroma vector store nếu dùng |
| `APP_ENV` | Môi trường chạy app |
| `APP_PORT` | Port backend |
| `APP_HOST` | Host backend |
| `CORS_ORIGINS` | Danh sách origin frontend được phép gọi API |
| `LANGCHAIN_API_KEY` | API key LangSmith nếu bật tracing |
| `LANGCHAIN_PROJECT` | Tên project LangSmith |
| `LANGCHAIN_TRACING_V2` | Bật/tắt LangSmith tracing |
| `LOG_LEVEL` | Mức log |

## Roadmap

1. Hoàn thiện authentication và phân quyền.
2. Thêm database models, persistence layer và migration.
3. Implement API nghiệp vụ cho lớp học, đề, rubric, bài làm, chấm điểm và phúc khảo.
4. Nối frontend với API thật.
5. Hoàn thiện upload file và lưu metadata bài làm.
6. Implement OCR service.
7. Mở rộng LangGraph agent thành pipeline chấm bài theo rubric.
8. Thêm review flow cho giáo viên.
9. Implement gradebook, export và phân tích lỗi sai.
10. Bổ sung unit test, integration test và E2E test.

## Troubleshooting

### Backend không start

```bash
pip install -r requirements.txt
```

Đảm bảo virtual environment đã được kích hoạt.

### Frontend không gọi được API

Kiểm tra `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

Kiểm tra backend:

```text
http://localhost:8000/health
```

Kiểm tra CORS trong `.env` backend:

```env
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### OpenAI call lỗi

Kiểm tra:

- `.env` có `OPENAI_API_KEY`
- API key còn hiệu lực
- Máy có kết nối mạng
- Model trong cấu hình khớp với code đang dùng

## Tài Liệu Liên Quan

- `ARCHITECTURE.md`
- `docs/`
- `WORKLOG.md`
- `JOURNAL.md`
- `presentation/`

## License

Repo hiện chưa có file `LICENSE`. Nếu dự án cần công bố mã nguồn hoặc nộp sản phẩm chính thức, nên bổ sung license phù hợp trước khi phát hành.
