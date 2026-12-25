from typing import Annotated

from pydantic import BaseModel, EmailStr, Field, StringConstraints

Text = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1)]
Lines = Annotated[list[Text], Field(min_length=1)]
Slug = Annotated[str, Field(pattern=r"^[a-z0-9]+(-[a-z0-9]+)*$")]


class Profile(BaseModel):
    name: Text
    intro_desktop: Lines
    intro_mobile: Lines
    bio: Lines
    email: EmailStr


class GalleryItem(BaseModel):
    poster: str = Field(pattern=r"^/design/[A-Za-z0-9_-]+[.](jpg|webp|png)$")
    video: str | None = Field(pattern=r"^/gallery/[A-Za-z0-9_-]+[.]mp4$")


class Skill(BaseModel):
    title: Text
    description: Text


class Project(BaseModel):
    slug: Slug
    type: Text
    name: Text
    artwork: int = Field(ge=0, le=2)
    number: Text
    metric: Text
    steps: Lines
    description: Text


class ProcessStep(BaseModel):
    title: Text
    body: Text


class ProjectStory(BaseModel):
    date: Text
    question: Text
    intro: Text
    tools: Text
    second: Text
    secondLabel: Text
    process: list[ProcessStep] = Field(min_length=1)
    decision: Text
    reason: Text


class ProjectDetail(Project, ProjectStory):
    """项目摘要及画廊下方的完整正文。"""


class Homepage(BaseModel):
    profile: Profile
    gallery: tuple[list[GalleryItem], list[GalleryItem]]
    skills: list[Skill]
    projects: list[Project]
