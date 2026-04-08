from __future__ import annotations

from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    app_name: str = "Agentic RPG"
    host: str = "127.0.0.1"
    port: int = 8765
    db_path: str = "agentic_rpg.db"

    # Test accounts (override via RPG_TEST_USERNAME / RPG_TEST_PASSWORD)
    test_username: str = "admin"
    test_password: str = ""

    # Session (override via RPG_SESSION_SECRET)
    session_secret: str = ""
    session_expire_hours: int = 24

    # LLM
    openai_api_key: str = ""
    llm_model: str = "gpt-4o-mini"

    model_config = {"env_prefix": "RPG_", "env_file": ".env", "env_file_encoding": "utf-8"}

    def validate_required(self) -> None:
        if not self.session_secret:
            raise ValueError(
                "RPG_SESSION_SECRET is not set. "
                "Set it via the RPG_SESSION_SECRET environment variable."
            )


settings = Settings()
