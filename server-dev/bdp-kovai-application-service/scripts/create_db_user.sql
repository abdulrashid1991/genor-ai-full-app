-- Creates the project's own database user in "genorai-dev".
-- Run as the RDS master user, connected to the genorai-dev database:
--   psql -h <host> -U <master user> -d genorai-dev -f scripts/create_db_user.sql
-- psql asks for the master password when it connects, then for the new user's password below,
-- so neither ends up in a file or the shell history.

\set ON_ERROR_STOP on
\prompt 'Password for the new user genorai_app: ' app_password

CREATE ROLE genorai_app LOGIN PASSWORD :'app_password';

-- CONNECT to use the database; CREATE so the audit log can make its own "audit" schema.
GRANT CONNECT, CREATE, TEMPORARY ON DATABASE "genorai-dev" TO genorai_app;

-- The app's tables live in public.
GRANT USAGE, CREATE ON SCHEMA public TO genorai_app;

-- Extensions need more rights than the app user has, so the master user adds them once:
-- uuid-ossp for TypeORM's uuid primary keys, hstore for the bdf audit log.
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS hstore;

\echo 'genorai_app created with access to genorai-dev'
