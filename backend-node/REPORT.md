# Báo cáo Backend — GradeMind (MVP Microservice)

> Cập nhật: 2026-06-12 · Nhánh: `feature/service` · Runtime: Node.js >= 20 (ESM, không dependency ngoài)

## 1. Tổng quan

Backend là một hệ **microservice** gồm **1 API Gateway + 8 domain service**, viết thuần Node.js (`node:http`, `fetch` built-in — không cần `npm install`). Frontend chỉ nói chuyện với Gateway qua tiền tố `/api`; Gateway xác thực JWT, rate-limit, định tuyến và cung cấp API tổng hợp.

Mỗi service **sở hữu store JSON riêng** trong `backend-node/data/` (ranh giới dữ liệu rõ ràng cho MVP; production thay bằng 1 DB/schema mỗi service).

| Thuộc tính | Giá trị |
|---|---|
| Ngôn ngữ | Node.js >= 20, ES Modules |
| Dependency ngoài | Không (chỉ Node built-in) |
| Auth | JWT HS256 tự ký (`authUtils.js`) |
| Lưu trữ | 1 file JSON / service (`data/*.json`) |
| AI chấm bài | 11 provider (OpenAI, Anthropic, Google… ) + mock fallback |
| Bất đồng bộ | Hàng đợi in-process trong submission-service (concurrency + retry) |
| Realtime | SSE `/submissions/:id/events` |

## 2. Sơ đồ kiến trúc

```mermaid
graph TB
    FE[Frontend / Client] -->|/api/*| GW[API Gateway :8000]

    GW -->|JWT verify| AUTH[Auth Service :8011]
    GW --> USER[User Service :8012]
    GW --> RUBRIC[Rubric Service :8013]
    GW --> SUB[Submission Service :8014]
    GW --> GRADING[Grading Service :8015]
    GW --> FILES[File Storage :8016]
    GW --> NOTI[Notification :8017]
    GW --> PAY[Payment :8018]

    AUTH --> AUTHDB[(auth.json)]
    USER --> USERDB[(user.json)]
    RUBRIC --> RUBRICDB[(rubric.json)]
    SUB --> SUBDB[(submission.json)]
    GRADING --> GRADINGDB[(grading.json)]
    FILES --> OBJ[(uploads/ + file-storage.json)]
    NOTI --> NOTIDB[(notification.json)]
    PAY --> PAYDB[(payment.json)]

    SUB --> QUEUE[Worker chấm bài async]
    QUEUE --> AI[AI Providers thật / mock]
    QUEUE --> GRADINGDB
    QUEUE --> SUBDB
```

### Luồng chấm bài chính (sequence)

```mermaid
sequenceDiagram
    participant FE as Frontend
    participant GW as Gateway
    participant SUB as Submission Svc
    participant Q as Worker (queue)
    participant AI as AI/Mock
    participant GR as Grading Svc

    FE->>GW: POST /api/submissions/upload (multipart)
    GW->>SUB: proxy + header x-user-*
    SUB->>SUB: lưu file + submission (status=queued)
    SUB-->>FE: 201 {id, processing}
    Q->>AI: OCR + chấm theo rubric
    AI-->>Q: scores, confidence, feedback
    Q->>Q: confidenceRouter → auto_approved / teacher_review / hold
    Q->>GR: ghi grading vào grading.json
    FE->>GW: GET /api/submissions/:id/status (hoặc SSE /events)
    GW->>SUB: trạng thái mới nhất
```

## 3. Danh sách service

| Service | Cổng | Trách nhiệm | Store |
|---|---|---|---|
| **api-gateway** | 8000 | Entry point, CORS, verify JWT qua auth, rate-limit, routing, API tổng hợp `/me/bootstrap` | — |
| **auth-service** | 8011 | Đăng ký, đăng nhập, phát/verify JWT, current user | `auth.json` |
| **user-service** | 8012 | Lớp học, học sinh, enrollment, profile | `user.json` |
| **rubric-service** | 8013 | CRUD rubric + parse rubric từ text | `rubric.json` |
| **submission-service** | 8014 | Đề/exam, upload bài, trạng thái, SSE, **worker chấm async** | `submission.json` |
| **grading-service** | 8015 | Review/finalize điểm, gradebook, export Excel, phúc khảo | `grading.json` |
| **file-storage-service** | 8016 | Phục vụ file upload, presign mock (ranh giới S3 sau này) | `uploads/`, `file-storage.json` |
| **notification-service** | 8017 | Hàng đợi email/SMS/Zalo (mock) | `notification.json` |
| **payment-service** | 8018 | Gói cước, checkout mock, webhook | `payment.json` |

## 4. Cấu trúc thư mục

```
backend-node/
├── src/
│   ├── micro.js              # Orchestrator: spawn 8 service + gateway (1 lệnh)
│   ├── gateway.js            # API Gateway (entry)
│   ├── config/
│   │   ├── config.js         # Cấu hình tập trung (đọc .env)
│   │   └── env.js            # Loader .env thủ công
│   ├── lib/                  # Hạ tầng dùng chung
│   │   ├── utils.js          # json/error/readJson/id/publicUrl…
│   │   ├── db.js             # Đọc/ghi JSON store + cross-service read
│   │   ├── serviceRuntime.js # Router + listenService cho mỗi service
│   │   ├── authUtils.js      # hashPassword, signJwt, verifyJwt
│   │   ├── multipart.js      # Parser multipart/form-data
│   │   └── xlsx.js           # Sinh file .xlsx (export gradebook)
│   ├── domain/               # Logic nghiệp vụ
│   │   ├── domainDtos.js     # DTO mapper (class/exam/submission/grading…)
│   │   ├── rubricParser.js   # Parse rubric từ text
│   │   ├── gradingPipeline.js# OCR + chấm (chọn AI thật hoặc mock)
│   │   ├── aiProviders.js    # 11 adapter AI (OpenAI, Anthropic, Google…)
│   │   ├── confidenceRouter.js# Định tuyến auto-approve / review / hold
│   │   └── submissionProcessor.js # Hàng đợi + worker + SSE
│   └── services/             # 8 microservice
│       ├── authService.js        rubricService.js     notificationService.js
│       ├── userService.js        submissionService.js paymentService.js
│       └── gradingService.js     fileStorageService.js
├── data/                     # Store JSON mỗi service (tạo tự động)
├── uploads/                  # File bài làm đã upload
├── package.json
└── Dockerfile
```

## 5. Cách chạy Backend

### 5.1 Local (1 lệnh — khuyến nghị)

```bash
cd backend-node
npm start            # = node src/micro.js → bật gateway + 8 service
```

> Trên Windows nếu bind `0.0.0.0` bị chặn, đặt `MICRO_SERVICE_HOST=127.0.0.1` trước khi chạy.

Kiểm tra hoạt động:

```bash
curl http://localhost:8000/gateway/health      # trạng thái gateway + danh sách upstream
curl http://localhost:8000/api/health          # health tổng
```

Smoke test nhanh (đăng ký → đăng nhập):

```bash
curl -X POST http://localhost:8000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"gv@example.com","name":"GV","password":"secret123","role":"teacher"}'
```

### 5.2 Docker Compose (mỗi service 1 container)

```bash
cp .env.example .env          # Windows: copy .env.example .env
docker compose up --build
```

Mỗi service là 1 container riêng, dùng chung volume `data/` và `uploads/`; gateway expose cổng `8000`.

### 5.3 Chạy lẻ từng service (debug)

```bash
node src/services/authService.js      # cần đặt *_SERVICE_PORT / DATA_FILE tương ứng
node src/gateway.js                   # cần các *_SERVICE_URL trỏ tới service
```

## 6. Cấu hình AI chấm bài

Mặc định backend dùng **mock OCR/chấm** để chạy được ngay không cần key. Để bật AI **thật**, cần **cả hai** trong `.env`:

```bash
ENABLE_REAL_AI=true
OPENAI_API_KEY=sk-...        # hoặc ANTHROPIC_API_KEY / GEMINI_API_KEY…
AI_PROVIDER=auto             # hoặc ghim 1 provider: openai | anthropic | google…
```

Lưu ý:
- Chỉ điền key mà để `ENABLE_REAL_AI=false` → vẫn chạy mock.
- Pipeline gửi **ảnh base64** → dùng model có **vision** (mặc định `gpt-4o-mini`, `claude-3-5-sonnet`, `gemini-1.5-pro` đều OK).
- **Không fallback về mock khi gọi AI lỗi**: key sai/hết quota → submission retry 2 lần rồi `failed`.
- Đổi `.env` xong phải **khởi động lại** backend.

## 7. Tổng hợp endpoint (qua Gateway, tiền tố `/api`)

| Nhóm | Ví dụ endpoint |
|---|---|
| Auth | `POST /auth/register`, `POST /auth/login`, `GET /auth/me` |
| Tổng hợp | `GET /me/bootstrap` (user + classes + exams + rubrics) |
| Lớp/HS | `GET/POST /classes`, `POST /classes/:id/students` |
| Rubric | `GET/POST /rubrics`, `POST /rubrics/parse` |
| Đề thi | `GET/POST /exams`, `PATCH /exams/:id/status` |
| Bài làm | `POST /submissions/upload`, `GET /submissions/:id/status`, `GET /submissions/:id/events` (SSE) |
| Chấm điểm | `GET/PUT /gradings/:id`, `POST /gradings/:id/finalize`, `POST /gradings/ai-regrade` |
| Gradebook | `GET /gradebook/exam/:id`, `GET /gradebook/exam/:id/export` (.xlsx) |
| Phúc khảo | `GET/POST /regrades`, `POST /regrades/:id/approve` |
| Khác | `POST /files/presign`, `POST /notifications/email`, `GET /payments/plans` |

> Route công khai (không cần JWT): `/health`, `POST /auth/login`, `POST /auth/register`, `GET /uploads/*`, `POST /payments/webhook`.

## 8. Trạng thái & ghi chú

- ✅ Đã verify end-to-end qua gateway: auth, CRUD, upload → worker → chấm → gradebook → export, `/me/bootstrap`, SSE.
- ⚠️ **Ranh giới ownership "mềm"**: worker của submission-service ghi trực tiếp vào `grading.json` (đánh đổi cho MVP nhẹ). Khi tách DB thật cần chuyển sang gọi API/queue giữa service.
- 🧹 Có thể dọn rác cũ: `data/db.json` (monolith cũ) và `data/smoke-micro/`.
