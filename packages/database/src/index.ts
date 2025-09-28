import { PrismaClient } from '@prisma/client'

// Global variable to store the Prisma client instance
declare global {
  var __prisma: PrismaClient | undefined
}

// Create a single instance of PrismaClient
const prisma = globalThis.__prisma || new PrismaClient({
  log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
})

// In development, store the client on the global object to prevent multiple instances
if (process.env.NODE_ENV === 'development') {
  globalThis.__prisma = prisma
}

export * from '@prisma/client'
export { prisma }

// Export types for better TypeScript support
export type {
    Alert, AlertSeverity, AlertType, CommunityHealth, CommunityMetricsHistory, ContributionType, Contributor, Dependency, DependencyTrend, DependencyType, Maintainer, MaintainerRole, MaintenanceStatus, Platform, Project,
    ProjectHealth, ProjectMetricsHistory, RiskLevel, Theme, User, Vulnerability, VulnerabilitySeverity,
    VulnerabilityStatus, VulnerabilityTrend
} from '@prisma/client'

