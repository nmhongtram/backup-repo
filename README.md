# C2-App-063 - GradeMind

GradeMind là ứng dụng web hỗ trợ giáo viên Toán THCS/THPT quản lý quy trình chấm bài viết tay bằng AI. Dự án được xây theo kiến trúc tách frontend và backend: frontend dùng React/Vite/TypeScript, backend dùng FastAPI, phần AI agent dùng LangGraph và LangChain.

README này mô tả trạng thái hiện tại của mã nguồn, cách chạy dự án trên máy local, cấu trúc thư mục, các API đang có và các phần còn đang ở dạng khung để tiếp tục phát triển.

## Mục tiêu sản phẩm

GradeMind hướng tới việc giảm thời gian chấm bài thủ công cho giáo viên bằng cách kết hợp các bước:

1. Tạo lớp học, đề kiểm tra và rubric chấm điểm.
2. Upload bài làm viết tay của học sinh.
3. OCR nội dung bài làm từ ảnh hoặc file scan.
4. Dùng AI để đối chiếu lời giải với rubric.
5. Gợi ý điểm, nhận xét và lỗi sai.
6. Cho giáo viên kiểm tra lại, chỉnh sửa và xác nhận điểm.
7. Công bố kết quả cho học sinh.
8. Hỗ trợ học sinh gửi yêu cầu phúc khảo.
9. Tổng hợp bảng điểm và phân tích lỗi sai phổ biến.

## Trạng thái hiện tại

Repo hiện có đầy đủ khung backend, frontend, agent, model, service, test và Docker. Tuy nhiên, cần lưu ý:

- Backend FastAPI hiện đang mount router chính tại `/api/v1`.
- Các endpoint chạy được trong router chính là:
  - `GET /health`
  - `GET /api/v1/status`
  - `POST /api/v1/chat`
- LangGraph agent hiện là agent mẫu gồm hai node chính: phân tích yêu cầu và phản hồi.
- Nhiều file nghiệp vụ như `auth_routes.py`, `exam_routes.py`, `grading_routes.py`, `ocr_service.py`, `grading_service.py` đang tồn tại dưới dạng scaffold hoặc file rỗng để mở rộng tiếp.
- Frontend đã có cấu trúc màn hình cho giáo viên và học sinh, bao gồm dashboard, tạo bài kiểm tra, upload bài làm, review OCR, chấm bài, bảng điểm, phân tích lỗi và phúc khảo.
- Database, OCR thực tế, xác thực JWT và luồng chấm bài hoàn chỉnh vẫn cần được nối đầy đủ.

## Tech Stack

| Thành phần | Công nghệ |
| --- | --- |
| Backend | FastAPI, Uvicorn, Pydantic, Pydantic Settings |
| AI Agent | LangGraph, LangChain |
| LLM | OpenAI qua `langchain-openai`, mặc định model `gpt-4o-mini` |
| Frontend | React 18, Vite, TypeScript, React Router, Tailwind CSS |
| HTTP Client | Axios |
| Icon | Lucide React |
| Test backend | Pytest, Pytest Asyncio, HTTPX |
| Format/lint Python | Ruff |
| Container | Docker, Docker Compose |
| Database dự kiến | SQLite cho development hoặc PostgreSQL khi triển khai đầy đủ |
| Vector store dự kiến | Chroma hoặc provider khác nếu bổ sung RAG |

## Yêu cầu môi trường

Cần cài trước:

- Python 3.11 trở lên.
- Node.js 18 trở lên.
- npm.
- Docker và Docker Compose nếu muốn chạy backend bằng container.
- OpenAI API key nếu dùng chức năng gọi LLM thật.

Kiểm tra nhanh:

```bash
python --version
node --version
npm --version
docker --version
```

## Cấu trúc thư mục

```text
C2-App-063/
├── src/                         # Backend FastAPI và LangGraph agent
│   ├── agents/                  # Agent graph, state, nodes, tools
│   │   ├── graph.py             # Khởi tạo LangGraph agent
│   │   ├── state.py             # Schema state của agent
│   │   ├── nodes/               # Các node xử lý trong agent
│   │   └── tools/               # Tool hỗ trợ agent
│   ├── api/                     # API routers
│   │   ├── routes.py            # Router chính hiện đang được mount
│   │   ├── auth_routes.py       # Scaffold cho authentication
│   │   ├── class_routes.py      # Scaffold quản lý lớp
│   │   ├── exam_routes.py       # Scaffold quản lý bài kiểm tra
│   │   ├── grading_routes.py    # Scaffold chấm bài
│   │   ├── gradebook_routes.py  # Scaffold bảng điểm
│   │   ├── regrade_routes.py    # Scaffold phúc khảo
│   │   ├── student_routes.py    # Scaffold học sinh
│   │   └── upload_routes.py     # Scaffold upload
│   ├── models/                  # Pydantic models và schema nghiệp vụ
│   ├── services/                # Business logic/service layer
│   ├── config.py                # Cấu hình đọc từ biến môi trường
│   └── main.py                  # FastAPI app entrypoint
├── frontend/                    # Ứng dụng React/Vite
│   ├── src/
│   │   ├── app/                 # Root app và routing
│   │   ├── components/          # Component dùng lại
│   │   ├── constants/           # Route constants và hằng số
│   │   ├── hooks/               # Custom hooks
│   │   ├── pages/               # Page theo role giáo viên/học sinh/auth
│   │   ├── services/            # Axios client và API service
│   │   ├── styles/              # Tailwind/global CSS
│   │   ├── types/               # TypeScript types
│   │   └── utils/               # Helper functions
│   ├── package.json
│   └── vite.config.ts
├── tests/                       # Test backend
│   ├── test_api/
│   └── test_agents/
├── docs/                        # Tài liệu bổ sung
├── eval/                        # Kết quả đánh giá/thử nghiệm
├── presentation/                # Tài liệu trình bày
├── scripts/                     # Script hỗ trợ setup/logging
├── Dockerfile                   # Build backend container
├── docker-compose.yml           # Chạy backend bằng Compose
├── Makefile                     # Lệnh tiện ích cho backend
├── requirements.txt             # Dependency Python
├── .env.example                 # Mẫu biến môi trường
└── README.md
```

## Cài đặt backend

Từ thư mục gốc repo:

```bash
python -m venv venv
```

Kích hoạt virtual environment trên Windows PowerShell:

```powershell
.\venv\Scripts\Activate.ps1
```

Nếu dùng Git Bash hoặc Linux/macOS:

```bash
source venv/bin/activate
```

Cài dependency:

```bash
pip install -r requirements.txt
```

Tạo file môi trường:

```bash
copy .env.example .env
```

Trên Linux/macOS:

```bash
cp .env.example .env
```

Sau đó mở `.env` và điền các giá trị cần thiết, đặc biệt là `OPENAI_API_KEY` nếu muốn gọi OpenAI thật.

## Chạy backend

Cách 1: chạy trực tiếp bằng Uvicorn:

```bash
uvicorn src.main:app --reload --host 0.0.0.0 --port 8000
```

Cách 2: dùng Makefile:

```bash
make run
```

Sau khi chạy, kiểm tra:

- Health check: `http://localhost:8000/health`
- API docs Swagger: `http://localhost:8000/docs`
- OpenAPI JSON: `http://localhost:8000/openapi.json`

## Cài đặt frontend

Từ thư mục gốc repo:

```bash
cd frontend
npm install
```

Chạy dev server:

```bash
npm run dev
```

Mặc định Vite thường chạy tại:

```text
http://localhost:5173
```

Nếu port `5173` đang bận, Vite sẽ tự chọn port khác và in URL trong terminal.

## Cấu hình frontend gọi backend

Frontend dùng Axios client tại `frontend/src/services/apiClient.ts`.

Biến môi trường frontend:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

Nếu không khai báo `VITE_API_URL`, frontend sẽ dùng mặc định:

```text
/api
```

Khi chạy frontend và backend tách port trong môi trường local, nên tạo file `frontend/.env` với nội dung:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

## Chạy bằng Docker

Docker Compose hiện cấu hình service backend.

Build và chạy:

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

Backend trong container chạy tại:

```text
http://localhost:8000
```

## Biến môi trường backend

Các biến chính trong `.env.example`:

| Biến | Ý nghĩa | Giá trị mặc định/gợi ý |
| --- | --- | --- |
| `OPENAI_API_KEY` | API key để gọi OpenAI | Bắt buộc nếu dùng LLM thật |
| `DATABASE_URL` | Chuỗi kết nối database | `sqlite:///./data/app.db` hoặc PostgreSQL |
| `CHROMA_PERSIST_DIR` | Nơi lưu Chroma vector store nếu dùng | `./data/chroma` |
| `APP_ENV` | Môi trường chạy app | `development`, `production`, `test` |
| `APP_PORT` | Port backend | `8000` |
| `APP_HOST` | Host backend | `0.0.0.0` |
| `CORS_ORIGINS` | Danh sách origin frontend được phép gọi API | `http://localhost:3000,http://localhost:5173` |
| `LANGCHAIN_API_KEY` | API key LangSmith nếu bật tracing | Tuỳ chọn |
| `LANGCHAIN_PROJECT` | Tên project LangSmith | `ai20k-agent` |
| `LANGCHAIN_TRACING_V2` | Bật/tắt LangSmith tracing | `true` hoặc `false` |
| `LOG_LEVEL` | Mức log | `DEBUG`, `INFO`, `WARNING`, `ERROR` |

## API hiện có

### `GET /health`

Kiểm tra backend còn sống hay không.

Response mẫu:

```json
{
  "status": "ok",
  "env": "development"
}
```

### `GET /api/v1/status`

Kiểm tra trạng thái agent.

Response mẫu:

```json
{
  "status": "ready",
  "agent": "LangGraph Agent v1.0"
}
```

### `POST /api/v1/chat`

Gửi message đến LangGraph agent.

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

Nếu `message` rỗng, backend sẽ trả validation error `422`.

## Luồng frontend

Frontend định nghĩa các route chính trong `frontend/src/constants/routes.ts`.

### Auth

| Route | Mục đích |
| --- | --- |
| `/login` | Đăng nhập |
| `/register` | Đăng ký |

### Giáo viên

Các màn hình giáo viên được bọc bởi `TeacherLayout` và yêu cầu user có role `teacher`.

| Route | Mục đích |
| --- | --- |
| `/dashboard` | Tổng quan |
| `/classes` | Quản lý lớp |
| `/create-test` | Tạo bài kiểm tra |
| `/upload-submissions` | Upload bài làm |
| `/ocr-review` | Kiểm tra kết quả OCR |
| `/grading/:submissionId` | Màn hình chấm bài |
| `/gradebook` | Bảng điểm |
| `/mistake-analytics` | Phân tích lỗi sai |
| `/regrade-queue` | Hàng đợi phúc khảo |

### Học sinh

Các màn hình học sinh được bọc bởi `StudentLayout` và yêu cầu user có role `student`.

| Route | Mục đích |
| --- | --- |
| `/student/dashboard` | Dashboard học sinh |
| `/student/result/:gradeId` | Chi tiết kết quả |
| `/student/regrade-request` | Gửi yêu cầu phúc khảo |

## Luồng agent hiện tại

Agent được khởi tạo trong `src/agents/graph.py` bằng `StateGraph`.

Luồng hiện tại:

```text
START
  -> analyze
  -> should_continue
  -> respond
  -> END
```

Trong đó:

- `analyze`: node xử lý/phân tích query đầu vào.
- `should_continue`: quyết định có đi tiếp sang `respond` hay kết thúc khi có lỗi.
- `respond`: node tạo phản hồi.

Đây là nền để mở rộng thành agent chấm bài thực tế, ví dụ:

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

## Chạy test

Chạy toàn bộ test backend:

```bash
pytest tests/ -v
```

Hoặc dùng Makefile:

```bash
make test
```

Các test hiện có kiểm tra:

- `GET /health`
- validation của `POST /api/v1/chat` khi message rỗng
- `GET /api/v1/status`
- LangGraph agent trả về state đúng cấu trúc cơ bản

## Lint và format

Kiểm tra lint Python:

```bash
ruff check src/ tests/
```

Format Python:

```bash
ruff format src/ tests/
```

Dùng Makefile:

```bash
make lint
make format
make check
```

Lưu ý: target `typecheck` trong Makefile gọi `mypy src/`, nhưng `mypy` hiện chưa có trong `requirements.txt`. Nếu muốn dùng typecheck, cần cài thêm:

```bash
pip install mypy
```

Frontend:

```bash
cd frontend
npm run lint
npm run build
```

## Gợi ý workflow phát triển

Một quy trình phát triển hợp lý cho dự án này:

1. Hoàn thiện backend authentication.
2. Thêm database models và persistence layer.
3. Implement class/exam/rubric/submission APIs.
4. Nối frontend service với API thật.
5. Hoàn thiện upload file và lưu metadata bài làm.
6. Implement OCR service.
7. Mở rộng LangGraph agent theo pipeline chấm bài.
8. Thêm màn hình giáo viên review và chỉnh sửa kết quả AI.
9. Implement gradebook và export.
10. Implement luồng phúc khảo cho học sinh.
11. Bổ sung test unit, integration và E2E.

## Các phần cần làm tiếp

### Backend

- Thêm database layer bằng SQLAlchemy hoặc lựa chọn ORM khác.
- Thêm migration bằng Alembic nếu dùng database quan hệ.
- Implement JWT authentication.
- Hoàn thiện các route trong `src/api/*_routes.py`.
- Bổ sung request/response schema cho từng nghiệp vụ.
- Implement upload file an toàn.
- Implement OCR thật bằng EasyOCR, Tesseract hoặc service ngoài.
- Implement grading service gọi LLM theo rubric.
- Thêm cơ chế lưu annotation, feedback và điểm.
- Thêm error handling thống nhất.

### Frontend

- Cấu hình `VITE_API_URL` rõ ràng cho từng môi trường.
- Nối các service trong `frontend/src/services` với API backend thật.
- Hoàn thiện state loading/error/empty cho từng màn hình.
- Bổ sung phân quyền theo token thật.
- Bổ sung form validation.
- Bổ sung test cho component và workflow chính.

### AI Agent

- Thiết kế state đầy đủ cho submission, OCR text, rubric, score, feedback, annotation.
- Tách node theo từng bước xử lý.
- Thêm tool đọc file, kiểm tra chất lượng ảnh, parse rubric, validate điểm.
- Thêm guardrail để không chấm vượt rubric.
- Log trace bằng LangSmith nếu cần theo dõi pipeline.

## Troubleshooting

### Backend không start được vì thiếu package

Chạy lại:

```bash
pip install -r requirements.txt
```

Đảm bảo virtual environment đang được kích hoạt.

### Frontend không gọi được API

Kiểm tra `frontend/.env`:

```env
VITE_API_URL=http://localhost:8000/api/v1
```

Kiểm tra backend đang chạy:

```text
http://localhost:8000/health
```

Kiểm tra CORS trong `.env` backend:

```env
CORS_ORIGINS=http://localhost:3000,http://localhost:5173
```

### OpenAI call lỗi

Kiểm tra:

- `.env` có `OPENAI_API_KEY`.
- Key còn hiệu lực.
- Model trong `MODEL_NAME` hoặc `model_name` tương ứng với code đang dùng.
- Máy có kết nối mạng.

### Docker chạy nhưng healthcheck fail

Kiểm tra log:

```bash
docker-compose logs -f backend
```

Đảm bảo `.env` tồn tại ở thư mục gốc và không thiếu biến quan trọng.

## Tài liệu liên quan

- `ARCHITECTURE.md`: tài liệu kiến trúc khung.
- `docs/`: tài liệu hướng dẫn theo chương.
- `WORKLOG.md`: nhật ký công việc.
- `JOURNAL.md`: ghi chú tiến trình.
- `presentation/`: tài liệu trình bày.

## Ghi chú về encoding

README này dùng UTF-8 để hiển thị tiếng Việt có dấu. Nếu mở trên Windows và thấy lỗi font hoặc lỗi dấu, hãy kiểm tra editor đang đọc file bằng UTF-8.

## License

Chưa thấy file `LICENSE` trong repo hiện tại. Nếu dự án cần công bố mã nguồn hoặc nộp sản phẩm, nên bổ sung license phù hợp trước khi phát hành.
