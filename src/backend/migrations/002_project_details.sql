CREATE TABLE project_details (
    project_slug text PRIMARY KEY REFERENCES projects(slug) ON UPDATE CASCADE ON DELETE CASCADE,
    period_label text NOT NULL CHECK (period_label ~ '[^[:space:]]'),
    question text NOT NULL CHECK (question ~ '[^[:space:]]'),
    intro text NOT NULL CHECK (intro ~ '[^[:space:]]'),
    tools text NOT NULL CHECK (tools ~ '[^[:space:]]'),
    secondary_value text NOT NULL CHECK (secondary_value ~ '[^[:space:]]'),
    secondary_label text NOT NULL CHECK (secondary_label ~ '[^[:space:]]'),
    decision text NOT NULL CHECK (decision ~ '[^[:space:]]'),
    reason text NOT NULL CHECK (reason ~ '[^[:space:]]')
);

-- The long-form process is ordered independently of the homepage's project_steps.
CREATE TABLE project_process (
    project_slug text REFERENCES project_details(project_slug) ON UPDATE CASCADE ON DELETE CASCADE,
    position integer CHECK (position > 0),
    title text NOT NULL CHECK (title ~ '[^[:space:]]'),
    body text NOT NULL CHECK (body ~ '[^[:space:]]'),
    PRIMARY KEY (project_slug, position)
);
