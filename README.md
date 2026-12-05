# ResearchLens

**An evaluation-first hybrid RAG research platform.** ResearchLens makes retrieval and generation quality observable through dense + BM25 retrieval, reciprocal-rank fusion, cross-encoder reranking, evidence gating, citation-aware generation, claim verification, and reproducible experiments.

- **Frontend:** React + JavaScript + Vite (no TypeScript)
- **API:** FastAPI + Pydantic
- **LLM:** Grok through the OpenAI-compatible xAI API
- **Retrieval:** Qdrant, BGE embeddings, BM25 sparse vectors, RRF
- **Evaluation:** ranx, RAGAS (optional), scikit-learn, pytest

## Architecture

```mermaid
flowchart TD
  A[Question] --> B[FastAPI]
  B --> C[Optional Grok router / query rewrite]
  C --> D[Dense BGE + BM25 retrieval]
  D --> E[Qdrant RRF fusion]
  E --> F[Cross-encoder reranker]
  F --> G{Evidence threshold}
  G -- insufficient --> H[Abstain]
  G -- sufficient --> I[Grok answer with document citations]
  I --> J[Claim verification]
  J --> K[Answer + citations + diagnostics]
  L[SciFact / custom corpus] --> M[Ingestion + metadata extraction]
  M --> D
  N[Evaluation dataset] --> O[Retrieval + generation metrics]
  O --> P[JSON results + regression tests]
```

## Quick start

### 1. Requirements
- Python 3.11+
- Node.js 20+
- Docker Desktop (for local Qdrant)
- An xAI API key for generation (retrieval can be developed without it)

### 2. Start Qdrant

```bash
docker compose up -d qdrant
```

Qdrant dashboard: http://localhost:6333/dashboard

### 3. Backend

```bash
cd backend
python -m venv .venv
# Windows PowerShell: .venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -e ".[dev]"
cp .env.example .env
# Add XAI_API_KEY to .env
uvicorn app.main:app --reload --port 8000
```

API docs: http://localhost:8000/docs

### 4. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173

### 5. Ingest a corpus
Use the UI's **Ingestion** page or:

```bash
curl -X POST http://localhost:8000/api/ingest/sample \
  -H "Content-Type: application/json" \
  -d '{"documents":[{"doc_id":"paper-001","title":"Example paper","abstract":"A short scientific abstract for testing retrieval."}]}'
```

The first embedding-model download can take time. Models are cached locally.

## Configuration

All runtime settings are environment variables. See `backend/.env.example`. Important controls:

| Variable | Purpose |
|---|---|
| `XAI_API_KEY` | xAI API key |
| `XAI_BASE_URL` | Defaults to `https://api.x.ai/v1` |
| `XAI_FAST_MODEL` | Low-latency routing / checking model |
| `XAI_STRONG_MODEL` | Answer generation model |
| `QDRANT_URL` | Local or remote Qdrant URL |
| `DENSE_MODEL` | Default `BAAI/bge-base-en-v1.5` |
| `RERANKER_MODEL` | Default `BAAI/bge-reranker-base` |
| `TOP_K_DENSE`, `TOP_K_SPARSE`, `TOP_K_FINAL` | Retrieval depths |
| `RERANK_THRESHOLD` | Evidence abstention threshold |
| `ENABLE_RERANK`, `ENABLE_CLAIM_CHECK` | Pipeline ablations |

Check `/api/config` to inspect active non-secret settings. API keys are never returned.

## Research protocol

1. Establish a dense-only baseline before enabling optional stages.
2. Keep the evaluation split separate from prompt/question-generation data.
3. Hand-verify generated questions and reference answers.
4. Run ablations with identical corpus, query set, and random seeds.
5. Report quality alongside latency, token usage, and estimated cost.
6. Calibrate claim-checker agreement against human labels; do not treat an LLM judge as ground truth.

Suggested ablations: dense, BM25, hybrid RRF, hybrid + reranker, rewrite, HyDE, and claim-checking. Record each run in `results/` and compare against `backend/config/thresholds.json`.

## Important implementation notes

- SciFact is a biomedical benchmark; its retrieval labels are useful, but do not imply domain-general performance.
- Reranker scores are model logits, not calibrated probabilities. Tune the evidence threshold on a held-out validation set.
- Citation presence is not proof of entailment. Claim verification is a diagnostic layer, not a guarantee.
- RAGAS APIs evolve; pin the version used for each experiment and save the exact configuration.
- Grok model identifiers can change. Configure model IDs rather than hardcoding them in application logic.
- Never commit `.env`, API keys, downloaded corpora, model weights, or private evaluation labels.

## Project layout

```text
ResearchLens/
├── backend/
│   ├── app/
│   │   ├── api/             # FastAPI routes
│   │   ├── core/            # settings and logging
│   │   ├── ingest/          # cleaning and indexing
│   │   ├── llm/             # Grok client and prompts
│   │   ├── retrieval/       # embeddings, Qdrant, reranking
│   │   ├── pipeline/        # RAG orchestration
│   │   └── evaluation/      # metrics and experiment runner
│   ├── tests/
│   └── config/
├── frontend/
│   └── src/
│       ├── components/
│       ├── pages/
│       ├── services/
│       └── styles/
├── data/                    # ignored local datasets
├── results/                 # experiment outputs
└── docker-compose.yml
```

## Development

```bash
# Backend tests
cd backend && pytest

# Frontend lint/build
cd frontend && npm run build
```

## License
Choose a license before publishing or accepting external contributions.
