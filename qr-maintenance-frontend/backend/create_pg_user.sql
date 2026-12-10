DO $$
BEGIN
   IF NOT EXISTS (SELECT FROM pg_catalog.pg_roles WHERE rolname = 'qr_maintenance_user') THEN
      CREATE ROLE qr_maintenance_user LOGIN PASSWORD '123';
   ELSE
      ALTER ROLE qr_maintenance_user WITH PASSWORD '123';
   END IF;
END
$$;

SELECT 'CREATE DATABASE qr_maintenance OWNER qr_maintenance_user'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'qr_maintenance')\gexec

GRANT ALL PRIVILEGES ON DATABASE qr_maintenance TO qr_maintenance_user;
