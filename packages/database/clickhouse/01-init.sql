-- Initialize ClickHouse for OSS Health Platform Analytics
-- This script sets up the analytics database structure

-- Create database
CREATE DATABASE IF NOT EXISTS oss_analytics;
USE oss_analytics;

-- Create table for health metrics history
CREATE TABLE IF NOT EXISTS health_metrics (
    project_id String,
    project_name String,
    platform String,
    language String,
    overall_score UInt8,
    security_score UInt8,
    maintenance_score UInt8,
    community_score UInt8,
    dependency_score UInt8,
    stars UInt32,
    forks UInt32,
    open_issues UInt32,
    vulnerability_count UInt16,
    critical_vulnerabilities UInt16,
    high_vulnerabilities UInt16,
    medium_vulnerabilities UInt16,
    low_vulnerabilities UInt16,
    last_commit_days_ago UInt16,
    contributor_count UInt16,
    maintainer_count UInt8,
    recorded_at DateTime DEFAULT now()
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(recorded_at)
ORDER BY (project_id, recorded_at)
TTL recorded_at + INTERVAL 2 YEAR;

-- Create table for vulnerability events
CREATE TABLE IF NOT EXISTS vulnerability_events (
    event_id String,
    project_id String,
    project_name String,
    cve_id String,
    vulnerability_title String,
    severity Enum8('critical' = 1, 'high' = 2, 'medium' = 3, 'low' = 4, 'info' = 5),
    score Float32,
    event_type Enum8('discovered' = 1, 'fixed' = 2, 'dismissed' = 3),
    affected_versions Array(String),
    fixed_versions Array(String),
    event_time DateTime DEFAULT now()
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(event_time)
ORDER BY (project_id, event_time)
TTL event_time + INTERVAL 5 YEAR;

-- Create table for user activity analytics
CREATE TABLE IF NOT EXISTS user_activity (
    user_id String,
    session_id String,
    action String,
    resource_type String,
    resource_id String,
    metadata String,
    ip_address String,
    user_agent String,
    timestamp DateTime DEFAULT now()
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (user_id, timestamp)
TTL timestamp + INTERVAL 1 YEAR;

-- Create table for API usage metrics
CREATE TABLE IF NOT EXISTS api_metrics (
    endpoint String,
    method String,
    status_code UInt16,
    response_time_ms UInt32,
    user_id String,
    ip_address String,
    timestamp DateTime DEFAULT now()
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(timestamp)
ORDER BY (endpoint, timestamp)
TTL timestamp + INTERVAL 6 MONTH;

-- Create table for project discovery events
CREATE TABLE IF NOT EXISTS project_discovery (
    project_id String,
    project_name String,
    platform String,
    language String,
    stars UInt32,
    discovery_source String,
    discovery_method String,
    discovered_at DateTime DEFAULT now()
) ENGINE = MergeTree()
PARTITION BY toYYYYMM(discovered_at)
ORDER BY (platform, discovered_at)
TTL discovered_at + INTERVAL 3 YEAR;

-- Create materialized views for common aggregations

-- Daily health score averages by language
CREATE MATERIALIZED VIEW IF NOT EXISTS daily_health_by_language
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (language, date)
AS SELECT
    language,
    toDate(recorded_at) as date,
    avg(overall_score) as avg_health_score,
    avg(security_score) as avg_security_score,
    avg(maintenance_score) as avg_maintenance_score,
    avg(community_score) as avg_community_score,
    avg(dependency_score) as avg_dependency_score,
    count() as project_count
FROM health_metrics
GROUP BY language, toDate(recorded_at);

-- Hourly vulnerability discovery rates
CREATE MATERIALIZED VIEW IF NOT EXISTS hourly_vulnerability_rates
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(hour)
ORDER BY (severity, hour)
AS SELECT
    severity,
    toStartOfHour(event_time) as hour,
    countIf(event_type = 'discovered') as discovered_count,
    countIf(event_type = 'fixed') as fixed_count,
    count() as total_events
FROM vulnerability_events
GROUP BY severity, toStartOfHour(event_time);

-- Daily API usage statistics
CREATE MATERIALIZED VIEW IF NOT EXISTS daily_api_usage
ENGINE = SummingMergeTree()
PARTITION BY toYYYYMM(date)
ORDER BY (endpoint, date)
AS SELECT
    endpoint,
    toDate(timestamp) as date,
    count() as request_count,
    avg(response_time_ms) as avg_response_time,
    countIf(status_code >= 400) as error_count,
    uniq(user_id) as unique_users
FROM api_metrics
GROUP BY endpoint, toDate(timestamp);

-- Create indexes for better query performance
-- Note: ClickHouse uses different indexing approach than PostgreSQL

-- Create dictionaries for lookup optimization
CREATE DICTIONARY IF NOT EXISTS project_lookup (
    project_id String,
    project_name String,
    platform String,
    language String
)
PRIMARY KEY project_id
SOURCE(CLICKHOUSE(HOST 'localhost' PORT 9000 USER 'default' TABLE 'projects' DB 'oss_analytics'))
LIFETIME(MIN 300 MAX 600)
LAYOUT(HASHED());

-- Create functions for common calculations
-- Note: ClickHouse functions are created differently than PostgreSQL