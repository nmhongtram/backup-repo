# GradeMind — Pitch Deck & Demo Materials

Thư mục này chứa tài liệu thuyết trình và demo cho **Demo Day AI20K** của dự án **GradeMind** (C2-App-063).

> AI hỗ trợ giáo viên Toán THCS/THPT chấm bài viết tay.

---

## Mục đích

| Deliverable BTC | File / Link | Vị trí lưu trữ |
|-----------------|-------------|----------------|
| #6 Video Demo | `video_demo.mp4` hoặc link YouTube | Upload YouTube, ghi link vào README |
| #7 Pitch Deck | `pitch_deck.pptx` → export `pitch_deck.pdf` | `/presentation/` |

Tham chiếu thêm: [`docs/guide/deliverables/checklist.md`](../docs/guide/deliverables/checklist.md), [`docs/guide/chapter-09.md`](../docs/guide/chapter-09.md).

---

## Cấu trúc thư mục

```
presentation/
├── README.md              # Hướng dẫn này
├── pitch_deck.pptx        # Slide gốc (chỉnh sửa tại đây)
├── pitch_deck.pdf         # Bản nộp chính thức (export từ .pptx)
├── video_demo.mp4         # Bản ghi local (backup, tối đa 5 phút)
├── screenshots/           # Ảnh chụp màn hình cho slide
│   ├── 01-dashboard.png
│   ├── 02-upload-ocr.png
│   ├── 03-grading-editor.png
│   └── 04-annotation.png
└── assets/                # Logo, icon, diagram (PNG/SVG)
    ├── logo.png
    └── architecture.png
```

**Quy tắc đặt tên file**

- Dùng `snake_case`, không dấu, không khoảng trắng.
- Ảnh screenshot: prefix số thứ tự theo luồng demo (`01-`, `02-`, ...).
- Không commit file > 10 MB — video upload lên YouTube/Drive, chỉ lưu link trong README.

---

## Pitch Deck — 10 slides (10 phút)

Mỗi slide ~1 phút. Một slide = một ý chính. Tối đa ~30 từ/slide, font ≥ 24pt.

### Slide 1 — Title

- **GradeMind** — AI Chấm Bài Toán Viết Tay
- Tagline: *Giảm 70% thời gian chấm bài, giữ nguyên chất lượng đánh giá*
- Tên team + logo
- Ngày Demo Day

### Slide 2 — Problem

- Giáo viên Toán THCS/THPT chấm hàng trăm bài viết tay mỗi kỳ thi
- Chấm thủ công: chậm, không đồng nhất, khó phản hồi chi tiết cho từng học sinh
- Target user: giáo viên Toán (chính), học sinh (xem điểm & phúc khảo)
- Số liệu (nếu có): thời gian chấm trung bình / số bài / kỳ thi

### Slide 3 — Solution

- GradeMind: OCR nhận diện bài viết tay → AI agent chấm theo rubric → annotation lỗi trên ảnh
- Giáo viên review & chỉnh sửa trước khi công bố điểm
- Khác biệt: chuyên biệt cho Toán, rubric tùy chỉnh, annotation trực quan trên ảnh bài làm

### Slide 4 — Product Demo

Screenshot/GIF từ `screenshots/`:

1. Upload ảnh bài làm
2. OCR review (chỉnh sửa text nhận diện)
3. Kết quả chấm AI + rubric từng tiêu chí
4. Annotation lỗi trên ảnh

### Slide 5 — Architecture

Diagram từ `assets/architecture.png` hoặc [`docs/architecture_diagram.md`](../docs/architecture_diagram.md):

```
Giáo viên (React UI) → FastAPI → LangGraph Agent → GPT-4o-mini
                              ↘ OCR Service
                              ↘ Database (PostgreSQL)
```

Giải thích ngắn: tại sao FastAPI (async), LangGraph (pipeline chấm bài có bước), React (UI tương tác annotation).

### Slide 6 — AI / LLM Approach

- **Pipeline LangGraph:** OCR → match rubric → verify toán → chấm điểm → sinh annotation → feedback
- **Tools:** `calculate` (kiểm tra biểu thức), rubric lookup
- **Prompt strategy:** system prompt chấm toán, few-shot theo dạng bài
- **Evaluation:** metrics trong [`eval/results/report.md`](../eval/results/report.md)

### Slide 7 — Technical Highlights

- Docker multi-stage + health check (`/health`)
- CI/CD (GitHub Actions): lint + test
- Test coverage (pytest)
- LangSmith tracing (AI logs)
- Response time trung bình (ms)

### Slide 8 — Demo Video

- Embed video hoặc QR code link YouTube
- Thời lượng: 3–5 phút
- Link mẫu: `https://youtu.be/<video-id>` (ghi vào README chính sau khi upload)

### Slide 9 — Challenges & Learnings

- Khó khăn: OCR chữ viết tay tiếng Việt, hallucination khi chấm toán, đồng bộ annotation ↔ tọa độ ảnh
- Cách giải quyết: (điền cụ thể theo team)
- Bài học: (điền cụ thể theo team)

### Slide 10 — Team & Next Steps

| Thành viên | Vai trò |
|------------|---------|
| (Tên) | Backend / AI Agent |
| (Tên) | Frontend / UI |
| (Tên) | DevOps / QA |

**Roadmap:** mở rộng dạng bài Hình học, tích hợp LMS, mobile app học sinh.

---

## Video Demo — Kịch bản 5 phút

| Phần | Thời lượng | Nội dung |
|------|------------|----------|
| Mở đầu | 0:00–0:30 | Giới thiệu team + vấn đề chấm bài viết tay |
| Upload & OCR | 0:30–1:30 | Upload ảnh bài làm → xem kết quả OCR → sửa lỗi nhận diện |
| AI chấm điểm | 1:30–3:00 | Chọn rubric → chạy AI grading → xem điểm từng tiêu chí |
| Annotation | 3:00–4:00 | Xem lỗi được đánh dấu trên ảnh, đọc feedback AI |
| Kết luận | 4:00–5:00 | Tóm tắt impact + kiến trúc + lời cảm ơn |

### Yêu cầu kỹ thuật video

- Độ phân giải: ≥ 1080p (HD)
- Audio rõ, không nhạc nền quá to
- Có phụ đề (khuyến khích)
- Upload YouTube ở chế độ **Unlisted**
- Có bản backup local: `video_demo.mp4` (phòng khi mạng lỗi khi demo live)

### Checklist quay video

- [ ] Chuẩn bị dữ liệu demo sẵn (ảnh bài làm, rubric mẫu)
- [ ] Wake up server trước khi quay (nếu dùng free tier Render/Railway)
- [ ] Quay toàn bộ luồng: upload → OCR → chấm → annotation
- [ ] Hiển thị kết quả AI rõ ràng (điểm, feedback, confidence)
- [ ] Thử demo live 1 lần trước khi quay
- [ ] Upload YouTube + ghi link vào [`README.md`](../README.md)

---

## Chuẩn bị Demo Day (live)

### Trước ngày demo

- [ ] `pitch_deck.pdf` export xong, font hiển thị đúng
- [ ] Live URL hoạt động (test incognito): Frontend + Backend + `/health`
- [ ] Video backup sẵn sàng (QR code trên slide 8)
- [ ] Thực hành thuyết trình ≥ 3 lần (đúng 10 phút)
- [ ] Chuẩn bị câu trả lời Q&A:
  - *Làm sao giảm hallucination khi chấm toán?*
  - *Tại sao chọn LangGraph thay vì gọi LLM trực tiếp?*
  - *Chi phí mỗi lần chấm bài?*
  - *Scale khi có nhiều giáo viên cùng chấm?*

### Trong buổi demo

- Ưu tiên **demo live** feature chính (upload → chấm → xem kết quả)
- Nếu live lỗi → chuyển sang video backup ngay, không debug trên sân khấu
- Một người trình bày, một người điều khiển demo (nếu team ≥ 2 người)

---

## Checklist nộp bài

### Pitch Deck

- [ ] Đủ 10 slides theo cấu trúc trên
- [ ] Export `pitch_deck.pdf` (ưu tiên PDF, tránh lỗi font khi mở trên máy BTC)
- [ ] Screenshot sản phẩm thật, không dùng mockup placeholder
- [ ] Architecture diagram rõ ràng, có mũi tên luồng dữ liệu
- [ ] Đã rehearsal đủ 10 phút

### Video Demo

- [ ] 3–5 phút, chất lượng HD
- [ ] Demo đủ luồng chính (OCR → AI chấm → annotation)
- [ ] Link YouTube ghi trong README
- [ ] Có phụ đề hoặc voice-over rõ ràng

### Liên kết cần cập nhật trong README chính

Sau khi hoàn thành, thêm vào [`README.md`](../README.md):

```markdown
## Demo Materials

| Tài liệu | Link |
|----------|------|
| Live Demo | https://your-app-url.com |
| Video Demo | https://youtu.be/<video-id> |
| Pitch Deck | [presentation/pitch_deck.pdf](./presentation/pitch_deck.pdf) |
```

---

## Tài liệu tham khảo

- [README dự án](../README.md)
- [Architecture Diagram](../docs/architecture_diagram.md)
- [Deliverables Checklist](../docs/guide/deliverables/checklist.md)
- [Chapter 09 — Nộp bài Demo Day](../docs/guide/chapter-09.md)
- [Evaluation Report](../eval/results/report.md)
