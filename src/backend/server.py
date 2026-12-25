from collections.abc import Iterator
from typing import Annotated

import psycopg
from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database import config, connect
from models import Homepage, Project, ProjectDetail

database_url, origins = config()
app = FastAPI(
    title="个人主页",
    docs_url="/api/docs",
    redoc_url=None,
    openapi_url="/api/openapi.json",
    swagger_ui_oauth2_redirect_url=None,
)
app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET"])


def get_db() -> Iterator[psycopg.Connection]:
    try:
        with connect(database_url) as conn:
            # All sections of a page come from the same snapshot.
            conn.execute("SET TRANSACTION ISOLATION LEVEL REPEATABLE READ, READ ONLY")
            yield conn
    except psycopg.Error as exc:
        raise HTTPException(503, "网站数据暂不可用") from exc


Database = Annotated[psycopg.Connection, Depends(get_db)]

PROJECT_FIELDS = """
           p.slug, p.name, p.artwork, p.project_type AS type,
           p.metric_value AS number, p.metric_label AS metric, p.description,
           ARRAY(SELECT label FROM project_steps WHERE project_slug = p.slug
                 ORDER BY position) AS steps
"""
PROJECTS = f"SELECT {PROJECT_FIELDS} FROM projects p"
DETAILS = f"""
    SELECT {PROJECT_FIELDS},
           d.period_label AS date, d.question, d.intro, d.tools,
           d.secondary_value AS second, d.secondary_label AS "secondLabel",
           d.decision, d.reason,
           (SELECT jsonb_agg(jsonb_build_object('title', title, 'body', body)
                             ORDER BY position)
            FROM project_process WHERE project_slug = p.slug) AS process
    FROM projects p
    JOIN project_details d ON d.project_slug = p.slug
"""


@app.get("/api/homepage", response_model=Homepage, summary="读取完整主页")
def homepage(conn: Database):
    profile = conn.execute("""
        SELECT name, intro_desktop, intro_mobile, bio, email
        FROM homepage_profile WHERE id = 1
    """).fetchone()
    if not profile:
        raise HTTPException(503, "主页尚未初始化")

    gallery = [[], []]
    for item in conn.execute("""
        SELECT row_no, poster, video FROM homepage_gallery ORDER BY row_no, position
    """):
        gallery[item.pop("row_no") - 1].append(item)
    skills = conn.execute(
        "SELECT title, description FROM skills ORDER BY position"
    ).fetchall()
    projects = conn.execute(PROJECTS + " ORDER BY p.position").fetchall()
    return {
        "profile": profile,
        "gallery": gallery,
        "skills": skills,
        "projects": projects,
    }


def check_detail(item: dict) -> dict:
    if not item["process"] or not item["steps"]:
        raise HTTPException(503, "项目内容尚未完整初始化")
    return item


@app.get(
    "/api/projects",
    response_model=list[ProjectDetail],
    summary="按画廊顺序读取项目及正文",
)
def projects(conn: Database):
    return [check_detail(row) for row in conn.execute(DETAILS + " ORDER BY p.position")]


@app.get(
    "/api/projects/{slug}/detail",
    response_model=ProjectDetail,
    summary="读取单个项目详情",
)
def project_detail(slug: str, conn: Database):
    item = conn.execute(DETAILS + " WHERE p.slug = %s", (slug,)).fetchone()
    if not item:
        raise HTTPException(404, "项目详情不存在")
    return check_detail(item)


@app.get("/api/projects/{slug}", response_model=Project, summary="读取单个项目摘要")
def project(slug: str, conn: Database):
    item = conn.execute(PROJECTS + " WHERE p.slug = %s", (slug,)).fetchone()
    if not item:
        raise HTTPException(404, "项目不存在")
    return item
