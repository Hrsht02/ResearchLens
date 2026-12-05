from functools import lru_cache
from sentence_transformers import SentenceTransformer, CrossEncoder
from app.core.config import settings

QUERY_PREFIX = "Represent this sentence for searching relevant passages: "


@lru_cache
def dense_model():
    return SentenceTransformer(settings.dense_model)


def embed_documents(texts: list[str]) -> list[list[float]]:
    vectors = dense_model().encode(texts, normalize_embeddings=True, show_progress_bar=False)
    return vectors.tolist()


def embed_query(query: str) -> list[float]:
    return embed_documents([QUERY_PREFIX + query])[0]


@lru_cache
def reranker():
    return CrossEncoder(settings.reranker_model)


def rerank(query: str, documents: list[dict]) -> list[dict]:
    if not documents:
        return []
    pairs = [(query, f"{d['title']}\n{d['abstract']}") for d in documents]
    scores = reranker().predict(pairs).tolist()
    ranked = [{**doc, "rerank_score": float(score)} for doc, score in zip(documents, scores)]
    return sorted(ranked, key=lambda item: item["rerank_score"], reverse=True)
