CREATE TABLE IF NOT EXISTS users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS organizations (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(200) NOT NULL
);

CREATE TABLE IF NOT EXISTS organization_users (
    organization_id BIGINT NOT NULL REFERENCES organizations(id),
    user_id BIGINT NOT NULL REFERENCES users(id),
    PRIMARY KEY (organization_id, user_id)
);

CREATE TABLE IF NOT EXISTS ebooks (
    id BIGSERIAL PRIMARY KEY,
    organization_id BIGINT NOT NULL REFERENCES organizations(id),
    title VARCHAR(255) NOT NULL,
    theme VARCHAR(100) NOT NULL,
    custom_theme VARCHAR(255),
    rules TEXT,
    target_audience TEXT,
    language_type TEXT,
    observations TEXT,
    status VARCHAR(50) NOT NULL DEFAULT 'DRAFT'
);

CREATE TABLE IF NOT EXISTS ebook_color_schemes (
    id SERIAL PRIMARY KEY,
    ebook_id BIGINT NOT NULL REFERENCES ebooks(id),
    color_name VARCHAR(100) NOT NULL,
    color_hex VARCHAR(7) NOT NULL
);

CREATE TABLE IF NOT EXISTS chapters (
    id BIGSERIAL PRIMARY KEY,
    ebook_id BIGINT NOT NULL REFERENCES ebooks(id),
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    position INTEGER NOT NULL,
    UNIQUE (ebook_id, position)
);

CREATE TABLE IF NOT EXISTS base_documents (
    id BIGSERIAL PRIMARY KEY,
    ebook_id BIGINT NOT NULL REFERENCES ebooks(id),
    original_file_name VARCHAR(255) NOT NULL,
    stored_file_name VARCHAR(255) NOT NULL,
    file_path TEXT NOT NULL,
    content_type VARCHAR(255) NOT NULL,
    file_size BIGINT NOT NULL
);