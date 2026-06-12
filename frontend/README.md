# GradeMind Frontend

Frontend mockup GradeMind dùng Vite, React, TypeScript, Tailwind CSS, React Router và lucide-react.

## Chạy local

```bash
cd frontend
npm install
npm run dev
```

## Build

```bash
npm run build
```

## Test

```bash
npm test -- --run
```

## Routes demo

- `/login`
- `/register`
- `/teacher/dashboard`
- `/teacher/classes`
- `/teacher/tests/new`
- `/teacher/tests/:testId/upload`
- `/teacher/submissions/:submissionId/ocr-review`
- `/teacher/submissions/:submissionId/grading`
- `/teacher/gradebook`
- `/teacher/analytics`
- `/teacher/regrade-requests`
- `/student/dashboard`
- `/student/results/:resultId`

## Mock data

Toàn bộ dữ liệu demo nằm ở `frontend/src/data/mockData.ts`.

Frontend hiện chỉ dùng mock data trong client, chưa nối backend, database hoặc AI thật.
