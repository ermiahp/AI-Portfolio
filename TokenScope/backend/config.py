from __future__ import annotations

from pydantic_settings import BaseSettings
from typing import Optional


class Settings(BaseSettings):
    openai_api_key: Optional[str] = None
    anthropic_api_key: Optional[str] = None
    demo_mode: bool = True
    gpt2_model_name: str = "gpt2"
    embedding_model_name: str = "all-MiniLM-L6-v2"
    cors_origins: list[str] = ["http://localhost:3000"]
    max_input_length: int = 2000

    @property
    def effective_demo_mode(self) -> bool:
        if self.demo_mode:
            return True
        return not self.openai_api_key and not self.anthropic_api_key

    model_config = {"env_file": ".env", "env_file_encoding": "utf-8"}


settings = Settings()
