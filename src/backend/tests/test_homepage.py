import json
from uuid import uuid4

import psycopg
import pytest
from fastapi.testclient import TestClient
from psycopg import sql

import server
from database import connect
from migrate import SEED, is_local, migrate


@pytest.fixture
def db():
    if not is_local(server.database_url):
        pytest.fail("Tests require a local PostgreSQL database")
    with connect(server.database_url) as conn, conn.transaction(force_rollback=True):
        schema = sql.Identifier("test_homepage_" + uuid4().hex)
        conn.execute(sql.SQL("CREATE SCHEMA {}").format(schema))
        conn.execute(sql.SQL("SET LOCAL search_path TO {}").format(schema))
        assert "001_homepage" in migrate(conn)
        yield conn


@pytest.fixture
def client(db):
    server.app.dependency_overrides[server.get_db] = lambda: db
    try:
        with TestClient(server.app) as api:
            yield api
    finally:
        server.app.dependency_overrides.clear()


def test_homepage_matches_frontend(client):
    response = client.get("/api/homepage")
    assert response.status_code == 200
    assert response.json() == json.loads(SEED.read_bytes())


def test_migrate_preserves_edits_and_order(db, client):
    db.execute("UPDATE homepage_profile SET name = '修改后'")
    db.execute("UPDATE projects SET position = 7 WHERE position = 1")
    db.execute("UPDATE project_steps SET position = 8 WHERE position = 1")
    assert migrate(db) == []
    data = client.get("/api/homepage").json()
    assert data["profile"]["name"] == "修改后"
    assert data["projects"][-1]["artwork"] == 0
    assert data["projects"][-1]["steps"] == ["定制简历", "跟进投递", "筛选岗位"]


def test_projects(client):
    for project in client.get("/api/homepage").json()["projects"]:
        assert client.get("/api/projects/" + project["slug"]).json() == project
    assert client.get("/api/projects/unknown").status_code == 404


def test_read_only(client):
    assert client.post("/api/homepage", json={}).status_code == 405
    assert client.delete("/api/projects/job-assistant").status_code == 405


def test_uninitialized(db, client):
    db.execute("DELETE FROM homepage_profile")
    assert client.get("/api/homepage").status_code == 503


def test_database_unavailable(monkeypatch):
    def unavailable(_url):
        raise psycopg.OperationalError("private connection details")

    monkeypatch.setattr(server, "connect", unavailable)
    with TestClient(server.app) as api:
        response = api.get("/api/homepage")
        assert response.status_code == 503
        assert "private" not in response.text


def test_constraints_and_cascade(db):
    with pytest.raises(psycopg.errors.UniqueViolation), db.transaction():
        db.execute("UPDATE skills SET position = 1 WHERE position = 2")
    with pytest.raises(psycopg.errors.CheckViolation), db.transaction():
        db.execute("UPDATE homepage_gallery SET row_no = 3")
    with pytest.raises(psycopg.errors.ForeignKeyViolation), db.transaction():
        db.execute("INSERT INTO project_steps VALUES ('unknown',1,'示例')")
    db.execute("DELETE FROM projects WHERE slug = 'job-assistant'")
    assert not db.execute(
        "SELECT 1 FROM project_steps WHERE project_slug = 'job-assistant'"
    ).fetchone()


def test_local_guard():
    assert is_local("postgresql://localhost/profile")
    assert not is_local("postgresql://db.example.org/profile")
    assert not is_local("postgresql://localhost/profile?hostaddr=192.0.2.1")
