# University Knowledge Assistant (RAG)

A bilingual (Vietnamese and English) Retrieval-Augmented Generation web assistant for university academic regulations, handbooks, and tuition/admission notices, built primarily for **International University - VNU-HCM (HCMIU)**.

The system answers student questions strictly from indexed official documents, displays verbatim verified citations side-by-side with each reply, and refuses when no supporting evidence is available.

---

## Key Features

- **Grounded Academic Q&A:** Retrieves structured article-level (`Điều`) and heading-based chunks using `BAAI/bge-m3` embeddings and generates structured JSON responses through local Ollama models (`llama3.2` or `qwen2.5:3b`).
- **Five-Layer Refusal & Grounding Safety:**
  1. Uncovered institution detection (`institution_not_covered`) before retrieval
  2. Calibrated cosine-similarity score gate (`gate = 0.615`, `low_retrieval_score`)
  3. Evidence-first JSON output schema (`citations` generated before `answer`)
  4. Model abstention & invalid output checks (`model_abstained`, `invalid_model_output`)
  5. Verbatim quote verification with fuzzy matching (`>= 90`) and chunk relinking (`unverified_citation`)
- **School Entity Detection (`rag/institutions.py`):** Recognizes 12 institutions across English/Vietnamese names, unaccented Vietnamese, exact whole-word abbreviations (`HCMIU`, `HCMUS`, `HCMUT`, `UIT`, `MOET`, `MIT`), and long-name typo variants, with manual selection from the UI dropdown.
- **Accounts & Persistent History:** `@university.edu.vn` registration, Argon2id password hashing, HttpOnly cookie sessions with CSRF/Origin checks, Redis session caching (with PostgreSQL fallback), password reset via local Mailpit, server-persisted chat history, and `requestId` idempotent retry handling.
- **Bounded Queue Control:** Serializes CPU LLM generation (`1` active request, up to `2` queued) with explicit queue/processing deadlines and `Retry-After` guidance.
- **Bilingual Study Workspace & Admin Console:** English/Vietnamese UI switcher, Light/Dark themes, two-sided `Sources | AI Chat` layout, and an admin-only `/admin` metadata search, version-history, and update interface.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React, TypeScript, Vite, CSS Modules, TanStack Query, Zustand, React Hook Form, Zod, Vitest |
| Backend API | Python 3.12+, FastAPI, SQLAlchemy, Alembic, Pydantic, Argon2id |
| RAG Core | `sentence-transformers` (`BAAI/bge-m3`), NumPy disk-cached index, RapidFuzz, Ollama (`llama3.2`, `qwen2.5:3b`) |
| Backing Services | PostgreSQL 17, Redis 8, Mailpit (via Docker Compose) |
| Evaluation | Custom harness (`eval/testset.py`, `eval/run_eval.py`, `eval/sweep_gate.py`, `eval/compare.py`) |

---

## Repository Structure

```text
.
├── api/                 # FastAPI routers, auth, chat persistence, bounded RAG queue, admin metadata APIs
├── core/                # Shared Pydantic contracts (Chunk, AnswerResult, TestQuestion), text normalization
├── rag/                 # Chunker, bge-m3 dense index, school detection, Ollama client, pipeline
├── eval/                # Benchmark builder/validator, evaluation runner, gate sweep, comparison CLI
├── scripts/             # Text extraction, manifest DB import, demo account seeding, operations checks
├── migrations/          # Alembic database migrations
├── data/                # manifest.csv (26 docs), raw/, processed/ canonical .txt, index/ vector cache
├── tests/               # Pytest unit, integration, migration, and live-LLM suites
├── docs/                # Project checklists, schema contracts, annotation guide, API handoff docs
├── frontend/            # React + Vite web application (verify folder name matches your branch)
├── compose.auth.yaml    # Local Docker services: PostgreSQL, Redis, Mailpit
├── alembic.ini          # Alembic migration configuration
├── requirements.txt     # Python dependencies
└── .env.example         # Local development environment template
```

---

## Quick Start (Local Development)

### Prerequisites

- **Python 3.12+**
- **Node.js** (LTS) and **npm**
- **Docker Desktop** (running WSL 2 on Windows)
- **Ollama** installed locally

### 1. Configure Environment Variables

From the repository root:

```powershell
copy .env.example .env
```

*(On Linux/macOS, use `cp .env.example .env`.)*

Check `.env` so `RAG_LLM_MODEL` matches an installed model tag from `ollama list` (for example `llama3.2` or `llama3.2:3b`). To work on accounts, chat history, or admin metadata without loading embedding/LLM models, set `RAG_ENABLED=false`.

### 2. Start PostgreSQL, Redis, and Mailpit

```powershell
docker compose -f compose.auth.yaml up -d
docker compose -f compose.auth.yaml ps
```

Services exposed locally:
- **PostgreSQL:** `127.0.0.1:55432` (`university` / `university`)
- **Redis:** `127.0.0.1:56379`
- **Mailpit:** SMTP `127.0.0.1:1025`, web inbox `http://127.0.0.1:8025`

### 3. Install Python Dependencies and Initialize the Database

```powershell
# Optional CPU-only PyTorch install:
# pip install torch --index-url https://download.pytorch.org/whl/cpu
pip install -r requirements.txt

alembic upgrade head
python -m scripts.seed_demo_accounts
python -m scripts.import_document_metadata
```

Local development accounts created by `seed_demo_accounts.py`:
- **Admin:** `admin@university.edu.vn` / `admin-demo-local-2026`
- **User:** `user@university.edu.vn` / `user-demo-local-2026`

### 4. Start Ollama

```powershell
ollama pull llama3.2
ollama serve
```

*(Optional for model comparison: `ollama pull qwen2.5:3b`. Skip `ollama serve` if the Ollama background service is already running.)*

### 5. Start the FastAPI Backend

From the repository root (first startup computes and caches `BAAI/bge-m3` embeddings in `data/index/`):

```powershell
uvicorn api.app:app --port 8000
```

Retrieval-only mode (no Ollama required):

```powershell
# Windows PowerShell:
$env:RAG_LLM="none"; uvicorn api.app:app --port 8000
```

Verify API health at `http://127.0.0.1:8000/api/health` and OpenAPI docs at `http://127.0.0.1:8000/docs`.

### 6. Start the Frontend

In a separate terminal:

```powershell
cd frontend
npm ci
npm run dev
```

Open **`http://localhost:5173`** in your browser (use `localhost` rather than `127.0.0.1` to match `FRONTEND_URL` for cookie and CSRF Origin checks).

---

## Testing and Verification

### Backend Tests

```powershell
# Offline unit, API, database, and smoke tests
pytest

# Live end-to-end LLM tests (requires running Ollama + llama3.2)
$env:RAG_LIVE="1"; pytest tests/test_live_llm.py; $env:RAG_LIVE=$null
```

### Frontend Checks

```powershell
cd frontend
npm run lint
npm run typecheck
npm run test
npm run build
```

---

## Evaluation Harness

The corpus contains **26 catalogued documents** (`13` indexed, `6` held out for unanswerable testing, `7` excluded scans/duplicates) and a frozen **52-question** benchmark (`30` dev, `22` test) covering 9 categories across Vietnamese (`27`) and English (`25`).

Note: `eval/questions/annotations.csv` and `eval/questions/testset.jsonl` are excluded from Git via `.gitignore` because they contain verbatim excerpts from university documents; `eval/questions/splits.lock.json` is tracked to lock splits and content fingerprints.

```powershell
# Build and validate reviewed benchmark questions
python -m eval.testset build --min-status reviewed

# Run development split evaluation
python -m eval.run_eval --config eval/configs/03c_dense_struct_llama32.yaml

# Calibrate retrieval-score refusal threshold on dev
python -m eval.sweep_gate eval/runs/<dev_run_folder>

# Run locked test split (requires --final; logged to eval/runs/test_runs.log)
python -m eval.run_eval --config eval/configs/final_llama32_gate.yaml --final

# Compare saved runs
python -m eval.compare eval/runs/<run_a> eval/runs/<run_b>
```

### Summary of Final Test-Split Results (`n = 22`, 16 answerable, 6 unanswerable, 0 errors)

- **School filtering (`rag/institutions.py`):** Improved `Hit@5` from `0.500` to `0.562` and `MRR` from `0.275` to `0.337` at `309 ms` mean retrieval latency.
- **Calibrated refusal gate (`llama3.2`, `gate = 0.615`):** Reduced unsupported answers from `0.667` to `0.333` (`Refusal F1: 0.444 -> 0.615`), lowered mean CPU latency from `6.41 s` to `4.84 s` (`p95: 10.19 s`), and maintained `100%` quote verification.
- **`qwen2.5:3b` (`gate = 0.0`):** Achieved `0.000` unsupported answers (`9.73 s` p95 latency) with a `0.625` false-refusal rate (`auto accuracy: 0.062` vs. `0.250` / `0.188` for `llama3.2`).

---

## Known Scope Limits

- Vector search uses disk-cached NumPy embeddings (`data/index/`) rather than `pgvector`.
- Hybrid retrieval (BM25 + dense fusion) and cross-encoder reranking are not yet implemented.
- `/admin` manages document metadata, status, and version/audit records only; live PDF upload and re-indexing from the browser remain future work.
- Local development deployment only (no production HTTPS domain or external SMTP provider).

---

## Documentation Index

- `README_KIT.md` — Initial corpus and environment setup notes
- `docs/01_corpus_v0_guide.md` — Corpus provenance and manifest rules
- `docs/02_chunk_schema.md` — Canonical text invariant and chunking specification
- `docs/03_annotation_guide.md` — Question authoring, review, and split protocol
- `docs/04_eval_skeleton.md` — Metrics and evaluation workflow
- `docs/07_api_and_wiring.md` — API response contracts and LLM prototype notes
- `docs/08_project_changes_and_handover.md` — Summary of backend auth, history, queue, and metadata additions

---

## Team (IT076IU Software Engineering, 2026)

- **Nguyễn Dương Đức Thịnh** (`ITCSIU24081`) — System architecture, RAG pipeline, backend API, evaluation harness
- **Nguyễn Chí Bảo** (`ITCSIU24008`) — React web interface, chat components, session integration, UI testing
- **Nguyễn Phúc An** (`ITCSIU24001`) — Corpus acquisition, text extraction, structure-aware chunking, unit tests
- **Nguyễn Hưng** (`ITCSIU24030`) — UI/UX redesign, UI/UX testing. Benchmark test set design & independent review, school entity detection rules, refusal threshold calibration, automated & end-to-end verification, metric & failure analysis, report writing

**Instructor:** Dr. Đặng Sĩ Ngữ, Ph.D.