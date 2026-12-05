from functools import lru_cache
import uuid
from qdrant_client import QdrantClient, models
from qdrant_client.models import PointStruct
from app.core.config import settings
from app.retrieval.embeddings import embed_documents, embed_query
from app.retrieval.sparse import embed_sparse_document, embed_sparse_query


@lru_cache
def client():
    return QdrantClient(url=settings.qdrant_url)


def ensure_collection():
    q = client()
    if q.collection_exists(settings.qdrant_collection):
        return
    q.create_collection(
        collection_name=settings.qdrant_collection,
        vectors_config={
            "dense": models.VectorParams(size=768, distance=models.Distance.COSINE)
        },
        sparse_vectors_config={
            "bm25": models.SparseVectorParams(modifier=models.Modifier.IDF)
        },
    )
    q.create_payload_index(
        settings.qdrant_collection, "doc_id", models.PayloadSchemaType.KEYWORD
    )


def upsert_documents(documents: list[dict]) -> int:
    ensure_collection()
    texts = [f"{d['title']}\n{d['abstract']}" for d in documents]
    dense_vectors = embed_documents(texts)
    sparse_vectors = [embed_sparse_document(text) for text in texts]
    points = [
        PointStruct(
            id=str(uuid.uuid5(uuid.NAMESPACE_URL, doc["doc_id"])),
            vector={"dense": dense, "bm25": sparse},
            payload=doc,
        )
        for doc, dense, sparse in zip(documents, dense_vectors, sparse_vectors)
    ]
    client().upsert(collection_name=settings.qdrant_collection, points=points, wait=True)
    return len(points)


def hybrid_search(query: str, dense_limit: int = 50, sparse_limit: int = 50,
                  final_limit: int = 50) -> list[dict]:
    ensure_collection()
    response = client().query_points(
        collection_name=settings.qdrant_collection,
        prefetch=[
            models.Prefetch(query=embed_query(query), using="dense", limit=dense_limit),
            models.Prefetch(query=embed_sparse_query(query), using="bm25", limit=sparse_limit),
        ],
        query=models.FusionQuery(fusion=models.Fusion.RRF),
        limit=final_limit,
        with_payload=True,
    )
    return [
        {**hit.payload, "fusion_score": float(hit.score)}
        for hit in response.points
    ]


def dense_search(query: str, limit: int = 20) -> list[dict]:
    ensure_collection()
    hits = client().query_points(
        collection_name=settings.qdrant_collection,
        query=embed_query(query),
        using="dense",
        limit=limit,
        with_payload=True,
    ).points
    return [{**hit.payload, "dense_score": float(hit.score)} for hit in hits]


def collection_info() -> dict:
    ensure_collection()
    info = client().get_collection(settings.qdrant_collection)
    return {"points_count": info.points_count or 0, "status": str(info.status)}
