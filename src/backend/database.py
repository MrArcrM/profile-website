import os
from pathlib import Path

import psycopg
from dotenv import dotenv_values
from psycopg.rows import dict_row

ROOT = Path(__file__).resolve().parent
LOCAL = ROOT / ".env.development.local"


def config() -> tuple[str, list[str]]:
    # Never mix credentials from the two files.
    production = os.getenv("APP_ENV") == "production"
    env = dotenv_values(ROOT / ".env" if production or not LOCAL.exists() else LOCAL)
    url = os.getenv("DATABASE_URL") or env.get("DATABASE_URL")
    if not url:
        raise RuntimeError("DATABASE_URL is required")
    origins = os.environ.get("ALLOWED_ORIGINS", env.get("ALLOWED_ORIGINS") or "")
    return url, [s.strip() for s in origins.split(",") if s.strip()]


def connect(url: str):
    return psycopg.connect(url, connect_timeout=4, row_factory=dict_row)
