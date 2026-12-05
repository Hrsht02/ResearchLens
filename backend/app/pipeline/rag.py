import re
from time import perf_counter
from app.core.config import settings
from app.llm.client import grok
from app.retrieval.store import dense_search, hybrid_search
from app.retrieval.embeddings import rerank
from app.schemas import Citation


def _context(docs: list[dict]) -> str:
    return "\n\n".join(
        f"[{d['doc_id']}] {d['title']}\n{d['abstract']}" for d in docs
    )


def answer_question(question: str, top_k: int = 5, use_rerank: bool | None = None) -> dict:
    started = perf_counter()
    # Hybrid retrieval fuses dense BGE and local BM25 candidates with Qdrant RRF.
    candidates = hybrid_search(
        question,
        dense_limit=settings.top_k_dense,
        sparse_limit=settings.top_k_sparse,
        final_limit=max(settings.rerank_candidates, top_k),
    )
    if not candidates:
        return {
            "answer": "I could not find relevant evidence in the indexed collection.",
            "citations": [], "abstained": True, "flags": ["no_retrieved_evidence"],
            "diagnostics": {"retrieved": 0, "latency_ms": round((perf_counter()-started)*1000, 2)}
        }

    should_rerank = settings.enable_rerank if use_rerank is None else use_rerank
    ranked = rerank(question, candidates[:settings.rerank_candidates]) if should_rerank else candidates
    selected = ranked[:top_k]
    best_score = selected[0].get("rerank_score", selected[0].get("fusion_score", 0.0))
    if should_rerank and best_score < settings.rerank_threshold:
        return {
            "answer": "I don't have enough evidence in the indexed documents to answer reliably.",
            "citations": [], "abstained": True, "flags": ["evidence_threshold_not_met"],
            "diagnostics": {"retrieved": len(candidates), "best_score": best_score,
                            "latency_ms": round((perf_counter()-started)*1000, 2)}
        }

    context = _context(selected)
    prompt = (
        "Answer the question using only the supplied scientific document context. "
        "Cite every material factual claim with its exact [doc_id]. If evidence is missing, "
        "say what cannot be established. Do not invent sources or facts.\n\n"
        f"CONTEXT:\n{context}\n\nQUESTION: {question}"
    )
    answer = grok.complete(
        [{"role": "system", "content": "You are a careful evidence-grounded research assistant."},
         {"role": "user", "content": prompt}],
        model=settings.xai_strong_model,
        temperature=0.0,
    )
    flags = []
    cited_ids = set(re.findall(r"\[([^\]]+)\]", answer))
    known_ids = {d["doc_id"] for d in selected}
    if cited_ids - known_ids:
        flags.append("unknown_citation_id")
    if not cited_ids:
        flags.append("missing_citations")

    if settings.enable_claim_check:
        try:
            check = grok.complete(
                [{"role": "system", "content": "Return concise JSON with supported_claims and unsupported_claims arrays. Be conservative."},
                 {"role": "user", "content": f"Check each factual claim in this answer against the context.\nCONTEXT:\n{context}\nANSWER:\n{answer}"}],
                model=settings.xai_fast_model, temperature=0.0, json_mode=True,
            )
            import json
            verdict = json.loads(check)
            if verdict.get("unsupported_claims"):
                flags.append("unsupported_claims_detected")
        except Exception:
            flags.append("claim_check_failed")

    citations = [
        Citation(doc_id=d["doc_id"], title=d["title"], snippet=d["abstract"][:360],
                 score=d.get("rerank_score", d.get("fusion_score")))
        for d in selected if d["doc_id"] in cited_ids
    ]
    return {
        "answer": answer, "citations": [c.model_dump() for c in citations],
        "abstained": False, "flags": flags,
        "diagnostics": {"retrieved": len(candidates), "reranked": should_rerank,
                        "best_score": best_score,
                        "latency_ms": round((perf_counter()-started)*1000, 2)}
    }
