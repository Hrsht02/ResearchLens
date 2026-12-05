from fastapi import APIRouter, HTTPException
from app.schemas import AskRequest, IngestRequest
from app.ingest.service import ingest_documents
from app.pipeline.rag import answer_question
from app.retrieval.store import collection_info
from app.core.config import settings

router = APIRouter(prefix="/api")


@router.get("/health")
def health():
    try:
        info = collection_info()
        qdrant_status = info["status"]
    except Exception as exc:
        qdrant_status = f"unavailable: {type(exc).__name__}"
    return {"status": "ok", "qdrant": qdrant_status,
            "llm_configured": bool(settings.xai_api_key)}


@router.get("/config")
def config():
    return {
        "collection": settings.qdrant_collection,
        "dense_model": settings.dense_model,
        "reranker_model": settings.reranker_model,
        "fast_model": settings.xai_fast_model,
        "strong_model": settings.xai_strong_model,
        "top_k_dense": settings.top_k_dense,
        "top_k_final": settings.top_k_final,
        "rerank_enabled": settings.enable_rerank,
        "claim_check_enabled": settings.enable_claim_check,
        "query_rewrite_enabled": settings.enable_query_rewrite,
    }


@router.post("/ingest")
def ingest(payload: IngestRequest):
    try:
        count = ingest_documents(payload.documents)
        return {"indexed": count, "message": "Documents indexed successfully."}
    except Exception as exc:
        raise HTTPException(status_code=502, detail=f"Ingestion failed: {exc}") from exc


@router.post("/ingest/sample")
def ingest_sample(payload: IngestRequest):
    return ingest(payload)


@router.post("/ask")
def ask(payload: AskRequest):
    try:
        return answer_question(payload.question, payload.top_k, payload.use_rerank)
    except RuntimeError as exc:
        raise HTTPException(status_code=503, detail=str(exc)) from exc
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"RAG pipeline failed: {exc}") from exc


@router.get("/collection")
def collection():
    try:
        return collection_info()
    except Exception as exc:
        raise HTTPException(status_code=503, detail=f"Qdrant unavailable: {exc}") from exc
