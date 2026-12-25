-- One public profile. Short ordered text fragments belong to the profile itself.
CREATE TABLE homepage_profile (
    id smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
    name text NOT NULL CHECK (btrim(name) <> ''),
    intro_desktop text[] NOT NULL CHECK (cardinality(intro_desktop) > 0),
    intro_mobile text[] NOT NULL CHECK (cardinality(intro_mobile) > 0),
    bio text[] NOT NULL CHECK (cardinality(bio) > 0),
    email text NOT NULL CHECK (email ~ '^[^[:space:]@]+@[^[:space:]@]+[.][^[:space:]@]+$')
);

CREATE TABLE homepage_gallery (
    row_no smallint NOT NULL CHECK (row_no IN (1, 2)),
    position integer NOT NULL CHECK (position > 0),
    poster text NOT NULL CHECK (poster ~ '^/design/[A-Za-z0-9_-]+[.](jpg|webp|png)$'),
    video text CHECK (video ~ '^/gallery/[A-Za-z0-9_-]+[.]mp4$'),
    PRIMARY KEY (row_no, position)
);

CREATE TABLE skills (
    id integer GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    position integer UNIQUE NOT NULL CHECK (position > 0),
    title text NOT NULL CHECK (btrim(title) <> ''),
    description text NOT NULL CHECK (btrim(description) <> '')
);

CREATE TABLE projects (
    slug text PRIMARY KEY CHECK (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
    position integer UNIQUE NOT NULL CHECK (position > 0),
    name text NOT NULL CHECK (btrim(name) <> ''),
    project_type text NOT NULL CHECK (btrim(project_type) <> ''),
    metric_value text NOT NULL CHECK (btrim(metric_value) <> ''),
    metric_label text NOT NULL CHECK (btrim(metric_label) <> ''),
    description text NOT NULL CHECK (btrim(description) <> ''),
    -- Index into the three Figma crops, independent of display order.
    artwork smallint NOT NULL CHECK (artwork BETWEEN 0 AND 2)
);

CREATE TABLE project_steps (
    project_slug text REFERENCES projects(slug) ON UPDATE CASCADE ON DELETE CASCADE,
    position integer CHECK (position > 0),
    label text NOT NULL CHECK (btrim(label) <> ''),
    PRIMARY KEY (project_slug, position)
);
