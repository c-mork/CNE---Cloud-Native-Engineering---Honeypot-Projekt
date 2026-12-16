CREATE TABLE users (
    id INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    username VARCHAR(100) NOT NULL UNIQUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE login_attempts (
    id              INTEGER GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    created_at      TIMESTAMPTZ NOT NULL DEFAULT now(),
    ip              VARCHAR(45) NOT NULL,      -- 45 chars fits IPv6
    user_agent      VARCHAR(512),
    username        VARCHAR(256) NOT NULL,
    password        VARCHAR(256) NOT NULL,
    session_id      UUID,                      -- groups attempts from one visit
    classification  VARCHAR(40) NOT NULL DEFAULT 'Login Attempt',  -- SQL Injection, XSS...
    severity        VARCHAR(10) NOT NULL DEFAULT 'Low',            -- High / Medium / Low
    country         VARCHAR(100),              -- from the GeoIP lookup
    city            VARCHAR(100),
    lat             DOUBLE PRECISION,
    lng             DOUBLE PRECISION,
    extra           JSONB                      -- extra slot for future data
);

CREATE INDEX idx_login_attempts_created_at ON login_attempts (created_at);
CREATE INDEX idx_login_attempts_ip ON login_attempts (ip);
CREATE INDEX idx_login_attempts_session_id ON login_attempts (session_id);
CREATE INDEX idx_login_attempts_severity ON login_attempts (severity);