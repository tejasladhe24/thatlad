-- Platform control-plane + Plane A (console) auth tables live in `thatlad_console`.
-- Plane B (app) auth tables live in `thatlad_app_auth`.
-- Project BYO databases are external and never created here.

CREATE DATABASE thatlad_console;
CREATE DATABASE thatlad_app_auth;

GRANT ALL PRIVILEGES ON DATABASE thatlad_console TO thatlad;
GRANT ALL PRIVILEGES ON DATABASE thatlad_app_auth TO thatlad;
