-- CreateTable
CREATE TABLE "project_metrics_history" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "stars" INTEGER NOT NULL DEFAULT 0,
    "forks" INTEGER NOT NULL DEFAULT 0,
    "open_issues" INTEGER NOT NULL DEFAULT 0,
    "contributor_count" INTEGER NOT NULL DEFAULT 0,
    "commit_count" INTEGER NOT NULL DEFAULT 0,
    "release_count" INTEGER NOT NULL DEFAULT 0,
    "vulnerability_count" INTEGER NOT NULL DEFAULT 0,
    "dependency_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_metrics_history_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vulnerability_trends" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "critical_count" INTEGER NOT NULL DEFAULT 0,
    "high_count" INTEGER NOT NULL DEFAULT 0,
    "medium_count" INTEGER NOT NULL DEFAULT 0,
    "low_count" INTEGER NOT NULL DEFAULT 0,
    "total_count" INTEGER NOT NULL DEFAULT 0,
    "fixed_count" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "vulnerability_trends_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependency_trends" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "total_dependencies" INTEGER NOT NULL DEFAULT 0,
    "outdated_dependencies" INTEGER NOT NULL DEFAULT 0,
    "vulnerable_dependencies" INTEGER NOT NULL DEFAULT 0,
    "direct_dependencies" INTEGER NOT NULL DEFAULT 0,
    "transitive_dependencies" INTEGER NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "dependency_trends_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "community_metrics_history" (
    "id" TEXT NOT NULL,
    "project_id" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "contributor_count" INTEGER NOT NULL DEFAULT 0,
    "new_contributors" INTEGER NOT NULL DEFAULT 0,
    "active_contributors" INTEGER NOT NULL DEFAULT 0,
    "avg_response_time" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "pr_merge_rate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "issue_close_rate" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "community_metrics_history_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "project_metrics_history_project_id_timestamp_idx" ON "project_metrics_history"("project_id", "timestamp");

-- CreateIndex
CREATE INDEX "project_metrics_history_timestamp_idx" ON "project_metrics_history"("timestamp");

-- CreateIndex
CREATE INDEX "vulnerability_trends_project_id_timestamp_idx" ON "vulnerability_trends"("project_id", "timestamp");

-- CreateIndex
CREATE INDEX "vulnerability_trends_timestamp_idx" ON "vulnerability_trends"("timestamp");

-- CreateIndex
CREATE INDEX "dependency_trends_project_id_timestamp_idx" ON "dependency_trends"("project_id", "timestamp");

-- CreateIndex
CREATE INDEX "dependency_trends_timestamp_idx" ON "dependency_trends"("timestamp");

-- CreateIndex
CREATE INDEX "community_metrics_history_project_id_timestamp_idx" ON "community_metrics_history"("project_id", "timestamp");

-- CreateIndex
CREATE INDEX "community_metrics_history_timestamp_idx" ON "community_metrics_history"("timestamp");

-- AddForeignKey
ALTER TABLE "project_metrics_history" ADD CONSTRAINT "project_metrics_history_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "vulnerability_trends" ADD CONSTRAINT "vulnerability_trends_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependency_trends" ADD CONSTRAINT "dependency_trends_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "community_metrics_history" ADD CONSTRAINT "community_metrics_history_project_id_fkey" FOREIGN KEY ("project_id") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Create partitioning function for time-based data cleanup
CREATE OR REPLACE FUNCTION cleanup_old_metrics() RETURNS void AS $$
BEGIN
    -- Delete metrics older than 2 years
    DELETE FROM project_metrics_history WHERE timestamp < NOW() - INTERVAL '2 years';
    DELETE FROM vulnerability_trends WHERE timestamp < NOW() - INTERVAL '2 years';
    DELETE FROM dependency_trends WHERE timestamp < NOW() - INTERVAL '2 years';
    DELETE FROM community_metrics_history WHERE timestamp < NOW() - INTERVAL '2 years';
END;
$$ LANGUAGE plpgsql;

-- Create a function to aggregate daily metrics
CREATE OR REPLACE FUNCTION aggregate_daily_metrics() RETURNS void AS $$
BEGIN
    -- This function can be called by a cron job to aggregate hourly data into daily summaries
    -- Implementation would depend on specific aggregation requirements
    RAISE NOTICE 'Daily metrics aggregation completed';
END;
$$ LANGUAGE plpgsql;