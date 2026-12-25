import json
import shutil

import psycopg
import pytest
from pydantic import ValidationError

import migrate
from database import ROOT


def test_gallery_and_detail_match_snapshots(client):
    summaries = json.loads(migrate.SEED.read_bytes())["projects"]
    stories = json.loads(migrate.DETAIL_SEED.read_bytes())
    expected = [p | stories[p["slug"]] for p in summaries]
    gallery = client.get("/api/projects")
    assert gallery.status_code == 200
    assert gallery.json() == expected
    for project in expected:
        response = client.get(f"/api/projects/{project['slug']}/detail")
        assert response.status_code == 200
        assert response.json() == project


def test_details_follow_database_order_and_edits(db, client):
    path = "/api/projects/job-assistant/detail"
    before = client.get(path).json()
    db.execute("""
        UPDATE projects SET position = 8, name = '新名称' WHERE slug = 'job-assistant';
        UPDATE project_details SET secondary_label = '新指标' WHERE project_slug = 'job-assistant';
        UPDATE project_process SET position = 4, body = '新说明'
            WHERE project_slug = 'job-assistant' AND position = 1;
    """)
    assert migrate.migrate(db) == []
    after = client.get(path).json()
    assert client.get("/api/projects").json()[-1] == after
    assert after["name"] == "新名称" and after["secondLabel"] == "新指标"
    assert after["steps"] == before["steps"]
    steps = before["process"]
    assert after["process"] == steps[1:] + [steps[0] | {"body": "新说明"}]


def test_detail_access(db, client):
    path = "/api/projects/job-assistant"
    assert client.post("/api/projects", json={}).status_code == 405
    assert client.delete(path + "/detail").status_code == 405
    assert client.get("/api/projects/unknown/detail").status_code == 404
    db.execute("DELETE FROM project_details WHERE project_slug = 'job-assistant'")
    assert client.get(path).status_code == 200
    assert client.get(path + "/detail").status_code == 404
    assert len(client.get("/api/projects").json()) == 2


def test_incomplete_process(db, client):
    db.execute("DELETE FROM project_process WHERE project_slug = 'job-assistant'")
    assert client.get("/api/projects/job-assistant/detail").status_code == 503
    assert client.get("/api/projects").status_code == 503
    assert client.get("/api/homepage").status_code == 200


def test_detail_constraints_and_cascade(db, client):
    with pytest.raises(psycopg.errors.CheckViolation), db.transaction():
        db.execute("UPDATE project_details SET question = '   '")
    with pytest.raises(psycopg.errors.UniqueViolation), db.transaction():
        db.execute("UPDATE project_process SET position = 1 WHERE position = 2")
    with pytest.raises(psycopg.errors.ForeignKeyViolation), db.transaction():
        db.execute("INSERT INTO project_process VALUES ('unknown',1,'标题','正文')")
    db.execute("UPDATE projects SET slug = 'renamed' WHERE slug = 'job-assistant'")
    assert client.get("/api/projects/renamed/detail").status_code == 200
    db.execute("DELETE FROM projects WHERE slug = 'renamed'")
    assert not db.execute(
        "SELECT 1 FROM project_details WHERE project_slug = 'renamed'"
    ).fetchone()
    assert not db.execute(
        "SELECT 1 FROM project_process WHERE project_slug = 'renamed'"
    ).fetchone()


@pytest.mark.parametrize(
    ("content", "error"),
    [('{"job-assistant": {}}', ValidationError), ("{}", ValueError)],
)
def test_upgrade_from_homepage_only(empty_db, tmp_path, monkeypatch, content, error):
    db = empty_db
    # Install only 001 to reproduce an existing database before the upgrade.
    migrations = tmp_path / "migrations"
    migrations.mkdir()
    shutil.copy(ROOT / "migrations/001_homepage.sql", migrations)
    with monkeypatch.context() as patch:
        patch.setattr(migrate, "ROOT", tmp_path)
        assert migrate.migrate(db) == ["001_homepage"]
    db.execute("UPDATE projects SET name = '旧库修改' WHERE slug = 'job-assistant'")
    db.execute("DELETE FROM projects WHERE slug = 'pet-store-support'")

    invalid = tmp_path / "invalid.json"
    invalid.write_text(content)
    with monkeypatch.context() as patch:
        patch.setattr(migrate, "DETAIL_SEED", invalid)
        with pytest.raises(error):
            migrate.migrate(db)
    assert (
        db.execute("SELECT to_regclass('project_details') AS name").fetchone()["name"]
        is None
    )
    assert migrate.migrate(db) == ["002_project_details"]
    assert db.execute("SELECT count(*) AS n FROM projects").fetchone()["n"] == 2
    assert db.execute("SELECT count(*) AS n FROM project_details").fetchone()["n"] == 2
    assert (
        db.execute("SELECT name FROM projects WHERE slug = 'job-assistant'").fetchone()[
            "name"
        ]
        == "旧库修改"
    )
