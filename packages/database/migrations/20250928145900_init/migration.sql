-- CreateEnum
CREATE TYPE "Platform" AS ENUM ('GITHUB', 'GITLAB', 'BITBUCKET');

-- CreateEnum
CREATE TYPE "DependencyType" AS ENUM ('DIRECT', 'TRANSITIVE', 'DEV', 'PEER');

-- CreateEnum
CREATE TYPE "VulnerabilitySeverity" AS ENUM ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO');

-- CreateEnum
CREATE TYPE "VulnerabilityStatus" AS ENUM ('OPEN', 'FIXED', 'DISMISSED', 'FALSE_POSITIVE');

-- CreateEnum
CREATE TYPE "MaintainerRole" AS ENUM ('OWNER', 'ADMIN', 'MAINTAINER', 'CONTRIBUTOR');

-- CreateEnum
CREATE TYPE "ContributionType" AS ENUM ('CODE', 'DOCUMENTATION', 'ISSUES', 'REVIEWS', 'TESTING');

-- CreateEnum
CREATE TYPE "RiskLevel" AS ENUM ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'MINIMAL');

-- CreateEnum
CREATE TYPE "MaintenanceStatus" AS ENUM ('ACTIVE', 'MAINTAINED', 'DEPRECATED', 'UNMAINTAINED', 'ARCHIVED');

-- CreateEnum
CREATE TYPE "CommunityHealth" AS ENUM ('THRIVING', 'HEALTHY', 'MODERATE', 'CONCERNING', 'INACTIVE');

-- CreateEnum
CREATE TYPE "AlertType" AS ENUM ('VULNERABILITY_DETECTED', 'HEALTH_SCORE_DROPPED', 'DEPENDENCY_OUTDATED', 'MAINTAINER_INACTIVE', 'SECURITY_AUDIT_FAILED');

-- CreateEnum
CREATE TYPE "AlertSeverity" AS ENUM ('CRITICAL', 'HIGH', 'MEDIUM', 'LOW', 'INFO');

-- CreateEnum
CREATE TYPE "Theme" AS ENUM ('LIGHT', 'DARK', 'SYSTEM');

-- CreateTable
CREATE TABLE "projects" (
    "id" TEXT NOT NULL,
    "owner" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "fullName" TEXT NOT NULL,
    "description" TEXT,
    "url" TEXT NOT NULL,
    "language" TEXT,
    "stars" INTEGER NOT NULL DEFAULT 0,
    "forks" INTEGER NOT NULL DEFAULT 0,
    "openIssues" INTEGER NOT NULL DEFAULT 0,
    "platform" "Platform" NOT NULL DEFAULT 'GITHUB',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "pushedAt" TIMESTAMP(3),

    CONSTRAINT "projects_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_health" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "overallScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "securityScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "maintenanceScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "communityScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "dependencyScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "vulnerabilityCount" INTEGER NOT NULL DEFAULT 0,
    "criticalVulnerabilities" INTEGER NOT NULL DEFAULT 0,
    "securityAuditScore" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "commitFrequency" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "issueResponseTime" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "prMergeTime" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "maintainerActivity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "contributorCount" INTEGER NOT NULL DEFAULT 0,
    "contributorDiversity" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "communityEngagement" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "documentationQuality" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "outdatedDependencies" INTEGER NOT NULL DEFAULT 0,
    "dependencyRisk" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "licenseCompliance" DOUBLE PRECISION NOT NULL DEFAULT 0,
    "riskLevel" "RiskLevel" NOT NULL DEFAULT 'MEDIUM',
    "maintenanceStatus" "MaintenanceStatus" NOT NULL DEFAULT 'ACTIVE',
    "communityHealth" "CommunityHealth" NOT NULL DEFAULT 'MODERATE',
    "lastUpdated" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_health_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "health_trends" (
    "id" TEXT NOT NULL,
    "projectHealthId" TEXT NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL,
    "overallScore" DOUBLE PRECISION NOT NULL,
    "securityScore" DOUBLE PRECISION NOT NULL,
    "maintenanceScore" DOUBLE PRECISION NOT NULL,
    "communityScore" DOUBLE PRECISION NOT NULL,
    "dependencyScore" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "health_trends_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "dependencies" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "latestVersion" TEXT,
    "type" "DependencyType" NOT NULL DEFAULT 'DIRECT',
    "isOutdated" BOOLEAN NOT NULL DEFAULT false,
    "healthScore" DOUBLE PRECISION NOT NULL DEFAULT 100,
    "license" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "dependencies_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "vulnerabilities" (
    "id" TEXT NOT NULL,
    "cveId" TEXT,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "severity" "VulnerabilitySeverity" NOT NULL,
    "score" DOUBLE PRECISION NOT NULL,
    "publishedAt" TIMESTAMP(3) NOT NULL,
    "fixedAt" TIMESTAMP(3),
    "status" "VulnerabilityStatus" NOT NULL DEFAULT 'OPEN',
    "affectedVersions" TEXT[],
    "fixedVersions" TEXT[],
    "references" TEXT[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "vulnerabilities_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_vulnerabilities" (
    "projectId" TEXT NOT NULL,
    "vulnerabilityId" TEXT NOT NULL,
    "detectedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_vulnerabilities_pkey" PRIMARY KEY ("projectId","vulnerabilityId")
);

-- CreateTable
CREATE TABLE "dependency_vulnerabilities" (
    "dependencyId" TEXT NOT NULL,
    "vulnerabilityId" TEXT NOT NULL,

    CONSTRAINT "dependency_vulnerabilities_pkey" PRIMARY KEY ("dependencyId","vulnerabilityId")
);

-- CreateTable
CREATE TABLE "maintainers" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "name" TEXT,
    "email" TEXT,
    "avatarUrl" TEXT,
    "platform" "Platform" NOT NULL DEFAULT 'GITHUB',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastActive" TIMESTAMP(3),
    "contributionCount" INTEGER NOT NULL DEFAULT 0,
    "responseTime" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "maintainers_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_maintainers" (
    "projectId" TEXT NOT NULL,
    "maintainerId" TEXT NOT NULL,
    "role" "MaintainerRole" NOT NULL DEFAULT 'CONTRIBUTOR',
    "joinedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "project_maintainers_pkey" PRIMARY KEY ("projectId","maintainerId")
);

-- CreateTable
CREATE TABLE "contributors" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "name" TEXT,
    "avatarUrl" TEXT,
    "platform" "Platform" NOT NULL DEFAULT 'GITHUB',
    "contributionCount" INTEGER NOT NULL DEFAULT 0,
    "firstContribution" TIMESTAMP(3),
    "lastContribution" TIMESTAMP(3),
    "contributionTypes" "ContributionType"[],
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "contributors_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "project_contributors" (
    "projectId" TEXT NOT NULL,
    "contributorId" TEXT NOT NULL,
    "contributionCount" INTEGER NOT NULL DEFAULT 0,
    "firstContribution" TIMESTAMP(3),
    "lastContribution" TIMESTAMP(3),

    CONSTRAINT "project_contributors_pkey" PRIMARY KEY ("projectId","contributorId")
);

-- CreateTable
CREATE TABLE "releases" (
    "id" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "tagName" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "publishedAt" TIMESTAMP(3) NOT NULL,
    "isPrerelease" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "releases_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "release_assets" (
    "id" TEXT NOT NULL,
    "releaseId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "downloadCount" INTEGER NOT NULL DEFAULT 0,
    "size" INTEGER NOT NULL,
    "contentType" TEXT NOT NULL,

    CONSTRAINT "release_assets_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "users" (
    "id" TEXT NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "name" TEXT,
    "avatarUrl" TEXT,
    "emailNotifications" BOOLEAN NOT NULL DEFAULT true,
    "securityAlerts" BOOLEAN NOT NULL DEFAULT true,
    "weeklyDigest" BOOLEAN NOT NULL DEFAULT true,
    "theme" "Theme" NOT NULL DEFAULT 'SYSTEM',
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "users_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "user_projects" (
    "userId" TEXT NOT NULL,
    "projectId" TEXT NOT NULL,
    "watchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "user_projects_pkey" PRIMARY KEY ("userId","projectId")
);

-- CreateTable
CREATE TABLE "alerts" (
    "id" TEXT NOT NULL,
    "userId" TEXT,
    "projectId" TEXT,
    "type" "AlertType" NOT NULL,
    "severity" "AlertSeverity" NOT NULL,
    "title" TEXT NOT NULL,
    "message" TEXT NOT NULL,
    "actionUrl" TEXT,
    "conditions" JSONB,
    "isEnabled" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "readAt" TIMESTAMP(3),

    CONSTRAINT "alerts_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "projects_fullName_key" ON "projects"("fullName");

-- CreateIndex
CREATE INDEX "projects_owner_name_idx" ON "projects"("owner", "name");

-- CreateIndex
CREATE INDEX "projects_language_idx" ON "projects"("language");

-- CreateIndex
CREATE INDEX "projects_stars_idx" ON "projects"("stars");

-- CreateIndex
CREATE INDEX "projects_updatedAt_idx" ON "projects"("updatedAt");

-- CreateIndex
CREATE UNIQUE INDEX "project_health_projectId_key" ON "project_health"("projectId");

-- CreateIndex
CREATE INDEX "health_trends_projectHealthId_timestamp_idx" ON "health_trends"("projectHealthId", "timestamp");

-- CreateIndex
CREATE INDEX "dependencies_projectId_idx" ON "dependencies"("projectId");

-- CreateIndex
CREATE INDEX "dependencies_name_idx" ON "dependencies"("name");

-- CreateIndex
CREATE UNIQUE INDEX "dependencies_projectId_name_type_key" ON "dependencies"("projectId", "name", "type");

-- CreateIndex
CREATE UNIQUE INDEX "vulnerabilities_cveId_key" ON "vulnerabilities"("cveId");

-- CreateIndex
CREATE INDEX "vulnerabilities_severity_idx" ON "vulnerabilities"("severity");

-- CreateIndex
CREATE INDEX "vulnerabilities_status_idx" ON "vulnerabilities"("status");

-- CreateIndex
CREATE INDEX "vulnerabilities_publishedAt_idx" ON "vulnerabilities"("publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "maintainers_username_key" ON "maintainers"("username");

-- CreateIndex
CREATE INDEX "maintainers_username_idx" ON "maintainers"("username");

-- CreateIndex
CREATE INDEX "maintainers_platform_idx" ON "maintainers"("platform");

-- CreateIndex
CREATE INDEX "contributors_username_idx" ON "contributors"("username");

-- CreateIndex
CREATE UNIQUE INDEX "contributors_username_platform_key" ON "contributors"("username", "platform");

-- CreateIndex
CREATE INDEX "releases_projectId_idx" ON "releases"("projectId");

-- CreateIndex
CREATE INDEX "releases_publishedAt_idx" ON "releases"("publishedAt");

-- CreateIndex
CREATE UNIQUE INDEX "releases_projectId_tagName_key" ON "releases"("projectId", "tagName");

-- CreateIndex
CREATE INDEX "release_assets_releaseId_idx" ON "release_assets"("releaseId");

-- CreateIndex
CREATE UNIQUE INDEX "users_username_key" ON "users"("username");

-- CreateIndex
CREATE UNIQUE INDEX "users_email_key" ON "users"("email");

-- CreateIndex
CREATE INDEX "alerts_userId_idx" ON "alerts"("userId");

-- CreateIndex
CREATE INDEX "alerts_projectId_idx" ON "alerts"("projectId");

-- CreateIndex
CREATE INDEX "alerts_type_idx" ON "alerts"("type");

-- CreateIndex
CREATE INDEX "alerts_severity_idx" ON "alerts"("severity");

-- AddForeignKey
ALTER TABLE "project_health" ADD CONSTRAINT "project_health_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "health_trends" ADD CONSTRAINT "health_trends_projectHealthId_fkey" FOREIGN KEY ("projectHealthId") REFERENCES "project_health"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependencies" ADD CONSTRAINT "dependencies_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_vulnerabilities" ADD CONSTRAINT "project_vulnerabilities_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_vulnerabilities" ADD CONSTRAINT "project_vulnerabilities_vulnerabilityId_fkey" FOREIGN KEY ("vulnerabilityId") REFERENCES "vulnerabilities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependency_vulnerabilities" ADD CONSTRAINT "dependency_vulnerabilities_dependencyId_fkey" FOREIGN KEY ("dependencyId") REFERENCES "dependencies"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "dependency_vulnerabilities" ADD CONSTRAINT "dependency_vulnerabilities_vulnerabilityId_fkey" FOREIGN KEY ("vulnerabilityId") REFERENCES "vulnerabilities"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_maintainers" ADD CONSTRAINT "project_maintainers_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_maintainers" ADD CONSTRAINT "project_maintainers_maintainerId_fkey" FOREIGN KEY ("maintainerId") REFERENCES "maintainers"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_contributors" ADD CONSTRAINT "project_contributors_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "project_contributors" ADD CONSTRAINT "project_contributors_contributorId_fkey" FOREIGN KEY ("contributorId") REFERENCES "contributors"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "releases" ADD CONSTRAINT "releases_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "release_assets" ADD CONSTRAINT "release_assets_releaseId_fkey" FOREIGN KEY ("releaseId") REFERENCES "releases"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_projects" ADD CONSTRAINT "user_projects_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "user_projects" ADD CONSTRAINT "user_projects_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_userId_fkey" FOREIGN KEY ("userId") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "alerts" ADD CONSTRAINT "alerts_projectId_fkey" FOREIGN KEY ("projectId") REFERENCES "projects"("id") ON DELETE CASCADE ON UPDATE CASCADE;
