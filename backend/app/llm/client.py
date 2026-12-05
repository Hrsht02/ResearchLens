import hashlib
import json
from diskcache import Cache
from openai import OpenAI
from app.core.config import settings

_cache = Cache(".cache/llm")


class GrokClient:
    def __init__(self):
        self.client = OpenAI(
            api_key=settings.xai_api_key or "missing-key",
            base_url=settings.xai_base_url,
            timeout=settings.request_timeout,
        )

    def complete(self, messages: list[dict], model: str | None = None,
                 temperature: float = 0.0, json_mode: bool = False) -> str:
        if not settings.xai_api_key:
            raise RuntimeError("XAI_API_KEY is not configured. Add it to backend/.env.")
        model = model or settings.xai_strong_model
        params = {"model": model, "messages": messages, "temperature": temperature}
        if json_mode:
            params["response_format"] = {"type": "json_object"}
        key = hashlib.sha256(json.dumps(params, sort_keys=True).encode()).hexdigest()
        cached = _cache.get(key)
        if cached is not None:
            return cached
        response = self.client.chat.completions.create(**params)
        text = response.choices[0].message.content or ""
        _cache.set(key, text, expire=60 * 60 * 24 * 30)
        return text

    def available_models(self) -> list[str]:
        if not settings.xai_api_key:
            return []
        return sorted(model.id for model in self.client.models.list().data)


grok = GrokClient()
