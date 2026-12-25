from uuid import uuid4

import pytest
from fastapi.testclient import TestClient
from psycopg import sql

import server
from database import connect
from migrate import is_local, migrate


@pytest.fixture
def empty_db():
    if not is_local(server.database_url):
        pytest.fail("Tests require a local PostgreSQL database")
    with connect(server.database_url) as conn, conn.transaction(force_rollback=True):
        schema = sql.Identifier("test_homepage_" + uuid4().hex)
        conn.execute(sql.SQL("CREATE SCHEMA {}").format(schema))
        conn.execute(sql.SQL("SET LOCAL search_path TO {}").format(schema))
        yield conn


@pytest.fixture
def db(empty_db):
    assert "001_homepage" in migrate(empty_db)
    return empty_db


@pytest.fixture
def client(db):
    server.app.dependency_overrides[server.get_db] = lambda: db
    try:
        with TestClient(server.app) as api:
            yield api
    finally:
        server.app.dependency_overrides.clear()
