import re
from app.retrieval.store import upsert_documents


def clean_text(text: str) -> str:
    text = re.sub(r"<[^>]+>", " ", text)
    return re.sub(r"\s+", " ", text).strip()


def ingest_documents(documents) -> int:
    cleaned = []
    for doc in documents:
        cleaned.append({
            "doc_id": doc.doc_id,
            "title": clean_text(doc.title),
            "abstract": clean_text(doc.abstract),
        })
    return upsert_documents(cleaned)
