-- Usuario de solo lectura para conectar Claude a la base con MCP (dbhub).
-- Solo puede consultar: no puede insertar, modificar ni borrar.
CREATE ROLE lectura LOGIN PASSWORD 'lectura';
GRANT CONNECT ON DATABASE talleres TO lectura;
GRANT USAGE ON SCHEMA public TO lectura;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO lectura;
ALTER DEFAULT PRIVILEGES FOR ROLE talleres IN SCHEMA public GRANT SELECT ON TABLES TO lectura;
