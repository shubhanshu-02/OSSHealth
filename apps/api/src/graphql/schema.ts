import { gql } from 'apollo-server-express';

export const typeDefs = gql`
  scalar DateTime
  scalar JSON

  type Query {
    # Project queries
    project(owner: String!, name: String!): Project
    projects(
      filters: ProjectFilters
      sort: ProjectSort
      pagination: PaginationInput
    ): ProjectConnection!
    searchProjects(
      query: String!
      filters: ProjectFilters
      pagination: PaginationInput
    ): ProjectConnection!
    
    # Health queries
    projectHealth(owner: String!, name: String!): ProjectHealth
    healthTrends(
      owner: String!
      name: String!
      timeRange: TimeRange!
    ): [HealthTrendPoint!]!
    
    # Security queries
    vulnerabilities(
      projectId: ID
      severity: [VulnerabilitySeverity!]
      status: [VulnerabilityStatus!]
      pagination: PaginationInput
    ): VulnerabilityConnection!
    
    # Analytics queries
    platformStats: PlatformStats!
    trendingProjects(timeRange: TimeRange!, limit: Int = 10): [Project!]!
    
    # Maintainer queries
    maintainerProfile(username: String!): MaintainerProfile
    maintainerProjects(username: String!): [Project!]!
  }

  type Mutation {
    # Project mutations
    trackProject(input: TrackProjectInput!): Project!
    updateProjectSettings(input: UpdateProjectSettingsInput!): Project!
    
    # Alert mutations
    createAlert(input: CreateAlertInput!): Alert!
    updateAlert(id: ID!, input: UpdateAlertInput!): Alert!
    deleteAlert(id: ID!): Boolean!
    
    # User mutations
    updateUserPreferences(input: UserPreferencesInput!): User!
  }

  type Subscription {
    # Real-time updates
    projectHealthUpdated(projectId: ID!): ProjectHealth!
    vulnerabilityDetected: Vulnerability!
    alertTriggered(userId: ID!): Alert!
  }

  # Core Types
  type Project {
    id: ID!
    owner: String!
    name: String!
    fullName: String!
    description: String
    url: String!
    language: String
    stars: Int!
    forks: Int!
    openIssues: Int!
    createdAt: DateTime!
    updatedAt: DateTime!
    pushedAt: DateTime!
    
    # Health & Analytics
    health: ProjectHealth!
    dependencies: [Dependency!]!
    vulnerabilities: [Vulnerability!]!
    maintainers: [Maintainer!]!
    contributors: [Contributor!]!
    releases: [Release!]!
    
    # Computed fields
    healthScore: Float!
    riskLevel: RiskLevel!
    maintenanceStatus: MaintenanceStatus!
    communityHealth: CommunityHealth!
  }

  type ProjectHealth {
    id: ID!
    projectId: ID!
    overallScore: Float!
    securityScore: Float!
    maintenanceScore: Float!
    communityScore: Float!
    dependencyScore: Float!
    
    # Detailed metrics
    metrics: HealthMetrics!
    trends: [HealthTrendPoint!]!
    lastUpdated: DateTime!
  }

  type HealthMetrics {
    # Security metrics
    vulnerabilityCount: Int!
    criticalVulnerabilities: Int!
    securityAuditScore: Float!
    
    # Maintenance metrics
    commitFrequency: Float!
    issueResponseTime: Float!
    prMergeTime: Float!
    maintainerActivity: Float!
    
    # Community metrics
    contributorCount: Int!
    contributorDiversity: Float!
    communityEngagement: Float!
    documentationQuality: Float!
    
    # Dependency metrics
    outdatedDependencies: Int!
    dependencyRisk: Float!
    licenseCompliance: Float!
  }

  type Dependency {
    id: ID!
    name: String!
    version: String!
    latestVersion: String!
    type: DependencyType!
    isOutdated: Boolean!
    vulnerabilities: [Vulnerability!]!
    healthScore: Float!
    license: String
  }

  type Vulnerability {
    id: ID!
    cveId: String
    title: String!
    description: String!
    severity: VulnerabilitySeverity!
    score: Float!
    publishedAt: DateTime!
    fixedAt: DateTime
    status: VulnerabilityStatus!
    affectedVersions: [String!]!
    fixedVersions: [String!]!
    references: [String!]!
  }

  type Maintainer {
    id: ID!
    username: String!
    name: String
    email: String
    avatarUrl: String
    role: MaintainerRole!
    joinedAt: DateTime!
    lastActive: DateTime!
    contributionCount: Int!
    responseTime: Float!
  }

  type Contributor {
    id: ID!
    username: String!
    name: String
    avatarUrl: String
    contributionCount: Int!
    firstContribution: DateTime!
    lastContribution: DateTime!
    contributionTypes: [ContributionType!]!
  }

  type Release {
    id: ID!
    tagName: String!
    name: String!
    description: String
    publishedAt: DateTime!
    isPrerelease: Boolean!
    assets: [ReleaseAsset!]!
  }

  type ReleaseAsset {
    id: ID!
    name: String!
    downloadCount: Int!
    size: Int!
    contentType: String!
  }

  # Analytics Types
  type PlatformStats {
    totalProjects: Int!
    totalVulnerabilities: Int!
    totalMaintainers: Int!
    averageHealthScore: Float!
    projectsByLanguage: [LanguageStats!]!
    healthDistribution: HealthDistribution!
    trendsOverTime: [TrendPoint!]!
  }

  type LanguageStats {
    language: String!
    count: Int!
    averageHealthScore: Float!
  }

  type HealthDistribution {
    excellent: Int!
    good: Int!
    fair: Int!
    poor: Int!
    critical: Int!
  }

  type TrendPoint {
    date: DateTime!
    value: Float!
    label: String!
  }

  type HealthTrendPoint {
    timestamp: DateTime!
    overallScore: Float!
    securityScore: Float!
    maintenanceScore: Float!
    communityScore: Float!
    dependencyScore: Float!
  }

  # User & Alert Types
  type User {
    id: ID!
    username: String!
    email: String!
    name: String
    avatarUrl: String
    preferences: UserPreferences!
    alerts: [Alert!]!
    watchedProjects: [Project!]!
  }

  type UserPreferences {
    emailNotifications: Boolean!
    securityAlerts: Boolean!
    weeklyDigest: Boolean!
    theme: Theme!
  }

  type Alert {
    id: ID!
    type: AlertType!
    severity: AlertSeverity!
    title: String!
    message: String!
    projectId: ID
    project: Project
    createdAt: DateTime!
    readAt: DateTime
    actionUrl: String
  }

  # Connection Types
  type ProjectConnection {
    edges: [ProjectEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }

  type ProjectEdge {
    node: Project!
    cursor: String!
  }

  type VulnerabilityConnection {
    edges: [VulnerabilityEdge!]!
    pageInfo: PageInfo!
    totalCount: Int!
  }

  type VulnerabilityEdge {
    node: Vulnerability!
    cursor: String!
  }

  type PageInfo {
    hasNextPage: Boolean!
    hasPreviousPage: Boolean!
    startCursor: String
    endCursor: String
  }

  # Input Types
  input ProjectFilters {
    languages: [String!]
    healthScoreMin: Float
    healthScoreMax: Float
    starsMin: Int
    starsMax: Int
    riskLevels: [RiskLevel!]
    maintenanceStatus: [MaintenanceStatus!]
    hasVulnerabilities: Boolean
  }

  input ProjectSort {
    field: ProjectSortField!
    direction: SortDirection!
  }

  input PaginationInput {
    first: Int
    after: String
    last: Int
    before: String
  }

  input TrackProjectInput {
    owner: String!
    name: String!
    platform: Platform = GITHUB
  }

  input UpdateProjectSettingsInput {
    projectId: ID!
    alertsEnabled: Boolean
    scanFrequency: ScanFrequency
  }

  input CreateAlertInput {
    type: AlertType!
    projectId: ID
    conditions: JSON!
  }

  input UpdateAlertInput {
    conditions: JSON
    isEnabled: Boolean
  }

  input UserPreferencesInput {
    emailNotifications: Boolean
    securityAlerts: Boolean
    weeklyDigest: Boolean
    theme: Theme
  }

  # Enums
  enum Platform {
    GITHUB
    GITLAB
    BITBUCKET
  }

  enum DependencyType {
    DIRECT
    TRANSITIVE
    DEV
    PEER
  }

  enum VulnerabilitySeverity {
    CRITICAL
    HIGH
    MEDIUM
    LOW
    INFO
  }

  enum VulnerabilityStatus {
    OPEN
    FIXED
    DISMISSED
    FALSE_POSITIVE
  }

  enum MaintainerRole {
    OWNER
    ADMIN
    MAINTAINER
    CONTRIBUTOR
  }

  enum ContributionType {
    CODE
    DOCUMENTATION
    ISSUES
    REVIEWS
    TESTING
  }

  enum RiskLevel {
    CRITICAL
    HIGH
    MEDIUM
    LOW
    MINIMAL
  }

  enum MaintenanceStatus {
    ACTIVE
    MAINTAINED
    DEPRECATED
    UNMAINTAINED
    ARCHIVED
  }

  enum CommunityHealth {
    THRIVING
    HEALTHY
    MODERATE
    CONCERNING
    INACTIVE
  }

  enum ProjectSortField {
    NAME
    STARS
    HEALTH_SCORE
    UPDATED_AT
    CREATED_AT
  }

  enum SortDirection {
    ASC
    DESC
  }

  enum TimeRange {
    HOUR
    DAY
    WEEK
    MONTH
    QUARTER
    YEAR
  }

  enum AlertType {
    VULNERABILITY_DETECTED
    HEALTH_SCORE_DROPPED
    DEPENDENCY_OUTDATED
    MAINTAINER_INACTIVE
    SECURITY_AUDIT_FAILED
  }

  enum AlertSeverity {
    CRITICAL
    HIGH
    MEDIUM
    LOW
    INFO
  }

  enum Theme {
    LIGHT
    DARK
    SYSTEM
  }

  enum ScanFrequency {
    REAL_TIME
    HOURLY
    DAILY
    WEEKLY
  }
`;