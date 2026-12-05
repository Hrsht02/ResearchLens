from functools import lru_cache
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    app_env: str = "development"
    api_cors_origins: str = "http://localhost:5173"
    xai_api_key: str = ""
    xai_base_url: str = "https://api.x.ai/v1"
    xai_fast_model: str = "grok-4-1-fast-reasoning"
    xai_strong_model: str = "grok-4.3"
    qdrant_url: str = "http://localhost:6333"
    qdrant_collection: str = "papers"
    dense_model: str = "BAAI/bge-base-en-v1.5"
    reranker_model: str = "BAAI/bge-reranker-base"
    top_k_dense: int = 50
    top_k_sparse: int = 50
    top_k_final: int = 5
    rerank_candidates: int = 50
    rerank_threshold: float = 0.0
    enable_rerank: bool = True
    enable_claim_check: bool = False
    enable_query_rewrite: bool = False
    request_timeout: int = 60

    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    @property
    def cors_origins(self) -> list[str]:
        return [origin.strip() for origin in self.api_cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
