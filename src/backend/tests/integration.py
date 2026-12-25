"""Opt-in local checks. Run with python -m pytest tests/integration.py."""

import json
import os
import shutil
import socket
import subprocess
import sys
import time
from contextlib import contextmanager
from pathlib import Path
from tempfile import TemporaryDirectory
from uuid import uuid4

import httpx
import pytest
from psycopg import sql
from psycopg.conninfo import make_conninfo

from database import ROOT, config, connect
from migrate import DETAIL_SEED, SEED, is_local, migrate

FRONTEND = ROOT.parent / "frontend"
HOST = "127.0.0.1"


@pytest.fixture
def database():
    url, _ = config()
    if not is_local(url):
        pytest.fail("Local PostgreSQL required")
    schema = "integration_" + uuid4().hex
    identifier = sql.Identifier(schema)
    with connect(url) as db:
        db.autocommit = True
        db.execute(sql.SQL("CREATE SCHEMA {}").format(identifier))
        try:
            db.execute(sql.SQL("SET search_path TO {}").format(identifier))
            migrate(db)
            yield db
        finally:
            db.execute(sql.SQL("DROP SCHEMA {} CASCADE").format(identifier))


@contextmanager
def service(command, cwd, env, path):
    with socket.socket() as sock:
        sock.bind((HOST, 0))
        port = sock.getsockname()[1]
    origin = f"http://{HOST}:{port}"
    with subprocess.Popen([*command, "--port", str(port)], cwd=cwd, env=env) as proc:
        try:
            deadline = time.monotonic() + 40
            while proc.poll() is None and time.monotonic() < deadline:
                try:
                    response = httpx.get(origin + path, timeout=20, trust_env=False)
                    response.raise_for_status()
                    break
                except httpx.ConnectError:
                    time.sleep(0.2)
            else:
                pytest.fail(f"Service did not start at {origin}")
            yield origin
        finally:
            proc.terminate()
            try:
                proc.wait(timeout=8)
            except subprocess.TimeoutExpired:
                proc.kill()


@pytest.fixture
def api(database):
    schema = database.execute("SELECT current_schema() AS name").fetchone()["name"]
    url = make_conninfo(config()[0], options=f"-csearch_path={schema}")
    cmd = [sys.executable, "-m", "uvicorn", "server:app", "--host", HOST]
    with (
        service(
            cmd, ROOT, dict(os.environ, DATABASE_URL=url), "/api/homepage"
        ) as origin,
        httpx.Client(base_url=origin, trust_env=False, timeout=20) as client,
    ):
        assert client.get("/api/homepage").json() == json.loads(SEED.read_bytes())
        yield client


@pytest.fixture
def frontend(api):
    # Keep generated files and test content away from the user's .next and out.
    with TemporaryDirectory(dir=FRONTEND.parent, prefix="test-web-") as temp:
        web = Path(temp)
        for name in ("package.json", "tsconfig.json", "next.config.ts"):
            shutil.copy(FRONTEND / name, web)
        shutil.copytree(FRONTEND / "app", web / "app")
        shutil.copytree(FRONTEND / "public", web / "public")
        (web / "node_modules").symlink_to(
            FRONTEND / "node_modules", target_is_directory=True
        )
        yield web, dict(os.environ, HOMEPAGE_API_BASE_URL=str(api.base_url))


@contextmanager
def unavailable(db, api):
    db.execute("ALTER TABLE homepage_profile RENAME TO offline_profile")
    try:
        assert api.get("/api/homepage").status_code == 503
        yield
    finally:
        db.execute("ALTER TABLE offline_profile RENAME TO homepage_profile")


@contextmanager
def unavailable_details(db, api):
    db.execute("ALTER TABLE project_details RENAME TO offline_details")
    try:
        assert api.get("/api/homepage").status_code == 200
        assert api.get("/api/projects").status_code == 503
        assert api.get("/api/projects/job-assistant/detail").status_code == 503
        yield
    finally:
        db.execute("ALTER TABLE offline_details RENAME TO project_details")


@pytest.fixture
def development(api, frontend):
    web, env = frontend
    env = dict(env, NEXT_PUBLIC_API_BASE_URL=str(api.base_url))
    del env["HOMEPAGE_API_BASE_URL"]
    cmd = ["node_modules/.bin/next", "dev", "--hostname", HOST]
    with service(cmd, web, env, "/") as origin:
        yield web, env, origin


def test_development(database, api, development):
    db = database
    web, env, origin = development
    assert "dev-check@example.org" not in api.get(origin).text
    db.execute("""
        UPDATE homepage_profile SET email = 'dev-check@example.org',
            intro_desktop = ARRAY['桌面联调'], intro_mobile = ARRAY['移动联调'],
            bio = ARRAY['联调简介', '第二段'];
        UPDATE skills SET title = '联调技能' WHERE position = 1;
        UPDATE projects SET position = 4 WHERE position = 1;
        UPDATE projects SET description = '联调摘要', metric_value = '86%'
            WHERE position = 2;
        UPDATE project_steps SET position = 4 WHERE position = 1;
        UPDATE project_details SET period_label = '2026.01 — 2026.11',
            question = '联调问题', intro = '联调介绍', tools = '联调工具',
            secondary_value = '427', secondary_label = '联调指标',
            decision = '联调取舍', reason = '联调原因'
            WHERE project_slug = 'pet-store-support';
        UPDATE project_process SET position = 4, title = '联调步骤', body = '联调说明'
            WHERE project_slug = 'pet-store-support' AND position = 1;
        UPDATE homepage_gallery SET position = 5 WHERE position = 1;
    """)
    assert (
        api.get("/api/homepage").json()["profile"]["email"] == "dev-check@example.org"
    )
    subprocess.run(
        [
            "node_modules/.bin/playwright",
            "test",
            "--config=integration",
            "--workers=1",
            f"--output={web / 'test-results'}",
        ],
        cwd=FRONTEND,
        env=dict(env, TEST_WEB_URL=origin, HOMEPAGE_API_BASE_URL=str(api.base_url)),
        check=True,
        timeout=100,
    )
    with unavailable(db, api):
        fallback = api.get(origin)
        assert fallback.status_code == 200
        assert json.loads(SEED.read_bytes())["profile"]["email"] in fallback.text
        assert "dev-check@example.org" not in fallback.text
    assert "dev-check@example.org" in api.get(origin).text


def test_detail_recovery(database, api, development):
    _, _, origin = development
    original = json.loads(DETAIL_SEED.read_bytes())["job-assistant"]["intro"]

    def check(expected, absent):
        for path in ["/projects/", "/projects/job-assistant/"]:
            response = api.get(origin + path)
            assert response.status_code == 200
            assert expected in response.text and absent not in response.text

    database.execute("""
        UPDATE project_details SET intro = '仅数据库可见'
        WHERE project_slug = 'job-assistant'
    """)
    check("仅数据库可见", original)
    with unavailable_details(database, api):
        check(original, "仅数据库可见")
    check("仅数据库可见", original)


def test_export(database, api, frontend):
    db = database
    web, env = frontend

    def build(**overrides):
        return subprocess.run(
            ["npm", "run", "build"],
            check=False,
            cwd=web,
            env=dict(env, **overrides),
            timeout=100,
            text=True,
            stdout=subprocess.PIPE,
            stderr=subprocess.STDOUT,
        )

    def check_projects(expected, absent):
        for page in ("projects/index.html", "projects/job-assistant/index.html"):
            html = (web / "out" / page).read_text()
            assert expected in html and absent not in html

    original = json.loads(DETAIL_SEED.read_bytes())["job-assistant"]["intro"]
    db.execute("UPDATE homepage_profile SET email = 'build-check@example.org'")
    db.execute(
        "UPDATE project_details SET intro = '首次导出' WHERE project_slug = 'job-assistant'"
    )
    result = build()
    assert result.returncode == 0, result.stdout
    assert "build-check@example.org" in (web / "out/index.html").read_text()
    check_projects("首次导出", original)
    db.execute("UPDATE homepage_profile SET email = 'new-build@example.org'")
    db.execute(
        "UPDATE projects SET slug = 'updated-support' WHERE slug = 'pet-store-support'"
    )
    db.execute(
        "UPDATE project_details SET intro = '再次导出' WHERE project_slug = 'job-assistant'"
    )
    result = build()
    assert result.returncode == 0, result.stdout
    assert "new-build@example.org" in (web / "out/index.html").read_text()
    check_projects("再次导出", "首次导出")
    assert (web / "out/projects/updated-support/index.html").is_file()
    assert not (web / "out/projects/pet-store-support/index.html").exists()
    assert (
        'href="/projects/updated-support/"'
        in (web / "out/projects/job-assistant/index.html").read_text()
    )
    with unavailable_details(db, api):
        result = build()
        assert (
            result.returncode != 0 and "/api/projects returned 503" in result.stdout
        ), result.stdout
    with unavailable(db, api):
        result = build()
        assert (
            result.returncode != 0 and "/api/homepage returned 503" in result.stdout
        ), result.stdout
        result = build(HOMEPAGE_API_BASE_URL="")
        assert result.returncode == 0, result.stdout
        html = (web / "out/index.html").read_text()
        assert json.loads(SEED.read_bytes())["profile"]["email"] in html
        assert "new-build@example.org" not in html
        check_projects(original, "再次导出")
        assert (web / "out/projects/pet-store-support/index.html").is_file()
        assert not (web / "out/projects/updated-support/index.html").exists()

    # A partial 200 response would leave one of the three paintings without a destination.
    db.execute("DELETE FROM project_details WHERE project_slug = 'job-assistant'")
    assert len(api.get("/api/projects").json()) == 2
    result = build()
    assert result.returncode != 0 and "画廊需要三个项目" in result.stdout, result.stdout
