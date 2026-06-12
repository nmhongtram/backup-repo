# GradeMind Node Backend

Dependency-free Node.js MVP backend for Sprint Backlog 2.

## Run

```bash
cd backend-node
npm start
```

The API listens on `http://localhost:8000`. Frontend requests can use either `/api/...` or direct paths such as `/auth/login`.

## Implemented Sprint 2 Scope

- Auth: register, login, JWT, current user, logout/refresh stubs.
- Class and student management: CRUD classes, add/import students.
- Assessment/exam management: create, update, duplicate, publish.
- Rubric parsing: Vietnamese text to rubric JSON with local heuristic parser.
- Upload: multipart upload to local `uploads/`, submission records, mock OCR/grading pipeline.
- Grading editor API: list/detail, approve, reject, edit step scores, undo last edit.
- Gradebook: list, summary, XLSX export.

Data is stored in `backend-node/data/db.json` for local MVP use. Uploaded files are stored in `backend-node/uploads/`.
