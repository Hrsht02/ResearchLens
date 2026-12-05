from pydantic import BaseModel, Field


class DocumentInput(BaseModel):
    doc_id: str = Field(min_length=1, max_length=200)
    title: str = Field(min_length=1, max_length=1000)
    abstract: str = Field(min_length=1, max_length=30000)


class IngestRequest(BaseModel):
    documents: list[DocumentInput] = Field(min_length=1, max_length=500)


class AskRequest(BaseModel):
    question: str = Field(min_length=3, max_length=4000)
    top_k: int = Field(default=5, ge=1, le=20)
    use_rewrite: bool | None = None
    use_rerank: bool | None = None


class Citation(BaseModel):
    doc_id: str
    title: str
    snippet: str
    score: float | None = None


class AskResponse(BaseModel):
    answer: str
    citations: list[Citation]
    abstained: bool = False
    flags: list[str] = []
    diagnostics: dict = {}


class HealthResponse(BaseModel):
    status: str
    qdrant: str
    llm_configured: bool
