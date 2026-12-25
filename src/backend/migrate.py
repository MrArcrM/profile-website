"""Explicit, transactional PostgreSQL schema installation. Never run at API startup."""

import argparse

import psycopg
from psycopg.conninfo import conninfo_to_dict
from pydantic import TypeAdapter

from database import ROOT, config, connect
from models import Homepage, ProjectStory, Slug

SEED = ROOT.parent / "shared" / "homepage.json"
DETAIL_SEED = ROOT.parent / "shared" / "project-details.json"


def seed(conn: psycopg.Connection, data: Homepage) -> None:
    conn.execute(
        """
        INSERT INTO homepage_profile (name, intro_desktop, intro_mobile, bio, email)
        VALUES (%(name)s, %(intro_desktop)s, %(intro_mobile)s, %(bio)s, %(email)s)
    """,
        data.profile.model_dump(),
    )
    with conn.cursor() as cur:
        cur.executemany(
            "INSERT INTO homepage_gallery (row_no, position, poster, video) VALUES (%s,%s,%s,%s)",
            [
                (row_no, pos, item.poster, item.video)
                for row_no, row in enumerate(data.gallery, 1)
                for pos, item in enumerate(row, 1)
            ],
        )
        cur.executemany(
            "INSERT INTO skills (position, title, description) VALUES (%s,%s,%s)",
            [
                (pos, skill.title, skill.description)
                for pos, skill in enumerate(data.skills, 1)
            ],
        )
        cur.executemany(
            """
            INSERT INTO projects (slug, position, project_type, name, artwork, metric_value, metric_label, description)
            VALUES (%(slug)s, %(position)s, %(type)s, %(name)s, %(artwork)s, %(number)s, %(metric)s, %(description)s)
        """,
            [
                dict(item.model_dump(), position=i)
                for i, item in enumerate(data.projects, 1)
            ],
        )
        cur.executemany(
            "INSERT INTO project_steps (project_slug, position, label) VALUES (%s,%s,%s)",
            [
                (project.slug, i, label)
                for project in data.projects
                for i, label in enumerate(project.steps, 1)
            ],
        )


def seed_details(conn: psycopg.Connection) -> None:
    stories = TypeAdapter(dict[Slug, ProjectStory]).validate_json(
        DETAIL_SEED.read_bytes()
    )
    homepage = Homepage.model_validate_json(SEED.read_bytes())
    missing = {project.slug for project in homepage.projects} - stories.keys()
    if missing:
        raise ValueError(f"缺少项目详情稿 {sorted(missing)}")

    # Existing databases may have removed or added projects since 001.
    with conn.cursor() as cur:
        for row in conn.execute("SELECT slug FROM projects"):
            slug = row["slug"]
            if slug not in stories:
                continue
            story = stories[slug]
            cur.execute(
                """
                INSERT INTO project_details (
                    project_slug, period_label, question, intro, tools,
                    secondary_value, secondary_label, decision, reason
                ) VALUES (
                    %(slug)s, %(date)s, %(question)s, %(intro)s, %(tools)s,
                    %(second)s, %(secondLabel)s, %(decision)s, %(reason)s
                )
                """,
                dict(story.model_dump(exclude={"process"}), slug=slug),
            )
            cur.executemany(
                """
                INSERT INTO project_process (project_slug, position, title, body)
                VALUES (%s, %s, %s, %s)
                """,
                [
                    (slug, i, step.title, step.body)
                    for i, step in enumerate(story.process, 1)
                ],
            )


def migrate(conn: psycopg.Connection) -> list[str]:
    applied = []
    with conn.transaction():
        conn.execute("SELECT pg_advisory_xact_lock(4860724)")
        conn.execute("""
            CREATE TABLE IF NOT EXISTS homepage_migrations (
                version text PRIMARY KEY,
                applied_at timestamptz NOT NULL DEFAULT now()
            )
        """)
        for path in sorted((ROOT / "migrations").glob("*.sql")):
            if conn.execute(
                "SELECT 1 FROM homepage_migrations WHERE version = %s", (path.stem,)
            ).fetchone():
                continue
            conn.execute(path.read_text(encoding="utf-8"))
            if path.stem == "001_homepage":
                seed(conn, Homepage.model_validate_json(SEED.read_bytes()))
            elif path.stem == "002_project_details":
                seed_details(conn)
            conn.execute(
                "INSERT INTO homepage_migrations (version) VALUES (%s)", (path.stem,)
            )
            applied.append(path.stem)
    return applied


def is_local(url: str) -> bool:
    params = conninfo_to_dict(url)
    return (
        params.get("host") in {"localhost", "127.0.0.1", "::1"}
        and "hostaddr" not in params
    )


if __name__ == "__main__":
    parser = argparse.ArgumentParser()
    parser.add_argument(
        "--allow-remote",
        action="store_true",
        help="Explicitly allow a non-local database",
    )
    args = parser.parse_args()
    url, _ = config()
    if not args.allow_remote and not is_local(url):
        parser.error("Expected an explicit localhost DATABASE_URL")
    with connect(url) as db:
        print("Applied:", migrate(db))
