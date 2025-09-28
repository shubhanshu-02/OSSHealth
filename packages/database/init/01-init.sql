-- Initialize OSS Health Platform Database
-- This script sets up the initial database structure and extensions

-- Enable required PostgreSQL extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";
CREATE EXTENSION IF NOT EXISTS "btree_gin";

-- Create custom types
CREATE TYPE project_platform AS ENUM ('github', 'gitlab', 'bitbucket');
CREATE TYPE vulnerability_severity AS ENUM ('critical', 'high', 'medium', 'low', 'info');
CREATE TYPE vulnerability_status AS ENUM ('open', 'fixed', 'dismissed', 'false_positive');
CREATE TYPE risk_level AS ENUM ('critical', 'high', 'medium', 'low');
CREATE TYPE maintenance_status AS ENUM ('active', 'inactive', 'deprecated', 'archived');
CREATE TYPE user_role AS ENUM ('user', 'admin', 'moderator');

-- Create indexes for better performance
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_platform ON projects(platform);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_language ON projects(language);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_stars ON projects(stars DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_updated_at ON projects(updated_at DESC);

-- Create full-text search indexes
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_projects_search ON projects USING gin(to_tsvector('english', name || ' ' || COALESCE(description, '')));

-- Create composite indexes for common queries
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_project_health_score ON project_health(project_id, overall_score DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_vulnerabilities_severity ON vulnerabilities(project_id, severity, status);

-- Create time-series tables for analytics
CREATE TABLE IF NOT EXISTS health_trends (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id UUID NOT NULL,
    overall_score INTEGER NOT NULL,
    security_score INTEGER NOT NULL,
    maintenance_score INTEGER NOT NULL,
    community_score INTEGER NOT NULL,
    dependency_score INTEGER NOT NULL,
    recorded_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT NOW()
);

-- Partition health_trends table by month for better performance
SELECT create_hypertable('health_trends', 'recorded_at', if_not_exists => TRUE);

-- Create indexes on time-series table
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_health_trends_project_time ON health_trends(project_id, recorded_at DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS idx_health_trends_score ON health_trends(overall_score DESC, recorded_at DESC);

-- Create materialized view for project statistics
CREATE MATERIALIZED VIEW IF NOT EXISTS project_statistics AS
SELECT 
    COUNT(*) as total_projects,
    COUNT(*) FILTER (WHERE platform = 'github') as github_projects,
    COUNT(*) FILTER (WHERE platform = 'gitlab') as gitlab_projects,
    AVG(stars) as avg_stars,
    COUNT(DISTINCT language) as total_languages,
    MAX(updated_at) as last_updated
FROM projects;

-- Create unique index on materialized view
CREATE UNIQUE INDEX IF NOT EXISTS idx_project_statistics ON project_statistics ((1));

-- Create function to refresh statistics
CREATE OR REPLACE FUNCTION refresh_project_statistics()
RETURNS void AS $$
BEGIN
    REFRESH MATERIALIZED VIEW CONCURRENTLY project_statistics;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update health trends
CREATE OR REPLACE FUNCTION insert_health_trend()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO health_trends (
        project_id,
        overall_score,
        security_score,
        maintenance_score,
        community_score,
        dependency_score
    ) VALUES (
        NEW.project_id,
        NEW.overall_score,
        NEW.security_score,
        NEW.maintenance_score,
        NEW.community_score,
        NEW.dependency_score
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create the trigger
DROP TRIGGER IF EXISTS health_trend_trigger ON project_health;
CREATE TRIGGER health_trend_trigger
    AFTER INSERT OR UPDATE ON project_health
    FOR EACH ROW
    EXECUTE FUNCTION insert_health_trend();

-- Create function for cleanup old health trends (keep last 90 days)
CREATE OR REPLACE FUNCTION cleanup_old_health_trends()
RETURNS void AS $$
BEGIN
    DELETE FROM health_trends 
    WHERE recorded_at < NOW() - INTERVAL '90 days';
END;
$$ LANGUAGE plpgsql;

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO postgres;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO postgres;
GRANT EXECUTE ON ALL FUNCTIONS IN SCHEMA public TO postgres;