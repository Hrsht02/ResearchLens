from functools import lru_cache
from fastembed import SparseTextEmbedding
from qdrant_client import models


@lru_cache
def sparse_model():
    # FastEmbed's BM25 implementation runs locally; no hosted embedding API is used.
    return SparseTextEmbedding(model_name="Qdrant/bm25")


def embed_sparse_document(text: str) -> models.SparseVector:
    vector = list(sparse_model().embed([text]))[0]
    return models.SparseVector(indices=vector.indices.tolist(), values=vector.values.tolist())


def embed_sparse_query(text: str) -> models.SparseVector:
    vector = list(sparse_model().query_embed(text))[0]
    return models.SparseVector(indices=vector.indices.tolist(), values=vector.values.tolist())
