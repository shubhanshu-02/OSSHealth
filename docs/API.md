# OSS Health Platform API Documentation

## Overview

The OSS Health Platform provides both GraphQL and REST APIs for accessing project health data, vulnerability information, and analytics. This document covers the main API endpoints and usage patterns.

## GraphQL API

### Endpoint
```
POST /graphql
```

### Authentication
```http
Authorization: Bearer <jwt_token>
```

### Core Queries

#### Get Project Health
```graphql
query GetProjectHealth($owner: String!, $name: String!) {
  project(owner: $owner, name: $name) {
    id
    fullName
    description
    stars
    forks
    language
    healthScore
    riskLevel
    maintenanceStatus
    
    health {
      overallScore
      securityScore
      maintenanceScore
      communityScore
      dependencyScore
      
      metrics {
        vulnerabilityCount
        criticalVulnerabilities
        commitFrequency
        issueResponseTime
        contributorCount
        outdatedDependencies
      }
    }
    
    vulnerabilities {
      id
      title
      severity
      score
      status
      publishedAt
    }
    
    dependencies {
      name
      version
      latestVersion
      isOutdated
      healthScore
      vulnerabilities {
        severity
        title
      }
    }
  }
}
```

#### Search Projects
```graphql
query SearchProjects($query: String!, $filters: ProjectFilters) {
  searchProjects(query: $query, filters: $filters) {
    edges {
      node {
        id
        fullName
        description
        language
        stars
        healthScore
        riskLevel
      }
    }
    pageInfo {
      hasNextPage
      endCursor
    }
    totalCount
  }
}
```

#### Get Health Trends
```graphql
query GetHealthTrends($owner: String!, $name: String!, $timeRange: TimeRange!) {
  healthTrends(owner: $owner, name: $name, timeRange: $timeRange) {
    timestamp
    overallScore
    securityScore
    maintenanceScore
    communityScore
    dependencyScore
  }
}
```

#### Get Platform Statistics
```graphql
query GetPlatformStats {
  platformStats {
    totalProjects
    totalVulnerabilities
    totalMaintainers
    averageHealthScore
    
    projectsByLanguage {
      language
      count
      averageHealthScore
    }
    
    healthDistribution {
      excellent
      good
      fair
      poor
      critical
    }
    
    trendsOverTime {
      date
      value
      label
    }
  }
}
```

### Mutations

#### Track New Project
```graphql
mutation TrackProject($input: TrackProjectInput!) {
  trackProject(input: $input) {
    id
    fullName
    healthScore
    riskLevel
  }
}
```

#### Create Alert
```graphql
mutation CreateAlert($input: CreateAlertInput!) {
  createAlert(input: $input) {
    id
    type
    severity
    title
    message
  }
}
```

### Subscriptions

#### Real-time Health Updates
```graphql
subscription ProjectHealthUpdated($projectId: ID!) {
  projectHealthUpdated(projectId: $projectId) {
    overallScore
    securityScore
    maintenanceScore
    communityScore
    dependencyScore
    lastUpdated
  }
}
```

#### Vulnerability Alerts
```graphql
subscription VulnerabilityDetected {
  vulnerabilityDetected {
    id
    title
    severity
    score
    affectedProjects {
      fullName
      healthScore
    }
  }
}
```

## REST API

### Base URL
```
https://api.oss-health.dev/v1
```

### Authentication
```http
Authorization: Bearer <jwt_token>
```

### Project Endpoints

#### Get Project Details
```http
GET /projects/{owner}/{name}
```

**Response:**
```json
{
  "id": "proj_123",
  "owner": "facebook",
  "name": "react",
  "fullName": "facebook/react",
  "description": "A declarative, efficient, and flexible JavaScript library for building user interfaces.",
  "url": "https://github.com/facebook/react",
  "language": "JavaScript",
  "stars": 220000,
  "forks": 45000,
  "openIssues": 800,
  "healthScore": 95.2,
  "riskLevel": "LOW",
  "maintenanceStatus": "ACTIVE",
  "createdAt": "2013-05-24T16:15:54Z",
  "updatedAt": "2024-01-15T10:30:00Z"
}
```

#### Get Project Health
```http
GET /projects/{owner}/{name}/health
```

**Response:**
```json
{
  "projectId": "proj_123",
  "overallScore": 95.2,
  "securityScore": 98.1,
  "maintenanceScore": 94.5,
  "communityScore": 96.8,
  "dependencyScore": 91.3,
  "metrics": {
    "vulnerabilityCount": 2,
    "criticalVulnerabilities": 0,
    "securityAuditScore": 98.1,
    "commitFrequency": 15.2,
    "issueResponseTime": 2.5,
    "prMergeTime": 3.8,
    "maintainerActivity": 94.5,
    "contributorCount": 1547,
    "contributorDiversity": 0.85,
    "communityEngagement": 96.8,
    "documentationQuality": 92.0,
    "outdatedDependencies": 3,
    "dependencyRisk": 8.7,
    "licenseCompliance": 100.0
  },
  "lastUpdated": "2024-01-15T10:30:00Z"
}
```

#### Get Project Vulnerabilities
```http
GET /projects/{owner}/{name}/vulnerabilities
```

**Query Parameters:**
- `severity`: Filter by severity (CRITICAL, HIGH, MEDIUM, LOW)
- `status`: Filter by status (OPEN, FIXED, DISMISSED)
- `limit`: Number of results (default: 50)
- `offset`: Pagination offset

**Response:**
```json
{
  "vulnerabilities": [
    {
      "id": "vuln_456",
      "cveId": "CVE-2024-1234",
      "title": "Cross-site Scripting (XSS) vulnerability",
      "description": "A reflected XSS vulnerability exists in the component...",
      "severity": "MEDIUM",
      "score": 6.1,
      "publishedAt": "2024-01-10T14:20:00Z",
      "fixedAt": null,
      "status": "OPEN",
      "affectedVersions": ["18.0.0", "18.1.0"],
      "fixedVersions": [],
      "references": [
        "https://github.com/facebook/react/security/advisories/GHSA-xxxx"
      ]
    }
  ],
  "pagination": {
    "total": 2,
    "limit": 50,
    "offset": 0,
    "hasMore": false
  }
}
```

#### Get Project Dependencies
```http
GET /projects/{owner}/{name}/dependencies
```

**Response:**
```json
{
  "dependencies": [
    {
      "id": "dep_789",
      "name": "lodash",
      "version": "4.17.20",
      "latestVersion": "4.17.21",
      "type": "DIRECT",
      "isOutdated": true,
      "healthScore": 85.5,
      "license": "MIT",
      "vulnerabilities": [
        {
          "severity": "HIGH",
          "title": "Prototype Pollution vulnerability"
        }
      ]
    }
  ]
}
```

### Search Endpoints

#### Search Projects
```http
GET /search/projects?q={query}&language={language}&min_stars={stars}
```

**Query Parameters:**
- `q`: Search query
- `language`: Programming language filter
- `min_stars`: Minimum star count
- `health_score_min`: Minimum health score
- `risk_level`: Risk level filter
- `limit`: Results limit (default: 20)
- `offset`: Pagination offset

**Response:**
```json
{
  "projects": [
    {
      "id": "proj_123",
      "fullName": "facebook/react",
      "description": "A declarative, efficient, and flexible JavaScript library...",
      "language": "JavaScript",
      "stars": 220000,
      "healthScore": 95.2,
      "riskLevel": "LOW"
    }
  ],
  "pagination": {
    "total": 1250,
    "limit": 20,
    "offset": 0,
    "hasMore": true
  }
}
```

### Analytics Endpoints

#### Get Platform Statistics
```http
GET /analytics/stats
```

**Response:**
```json
{
  "totalProjects": 2500000,
  "totalVulnerabilities": 15000,
  "totalMaintainers": 500000,
  "averageHealthScore": 78.5,
  "projectsByLanguage": [
    {
      "language": "JavaScript",
      "count": 850000,
      "averageHealthScore": 82.1
    }
  ],
  "healthDistribution": {
    "excellent": 125000,
    "good": 750000,
    "fair": 1200000,
    "poor": 350000,
    "critical": 75000
  }
}
```

#### Get Trending Projects
```http
GET /analytics/trending?timeRange=WEEK&limit=10
```

**Response:**
```json
{
  "projects": [
    {
      "id": "proj_456",
      "fullName": "microsoft/vscode",
      "healthScore": 93.8,
      "stars": 155000,
      "language": "TypeScript",
      "trend": "UP"
    }
  ]
}
```

### User Endpoints

#### Get User Profile
```http
GET /users/me
```

**Response:**
```json
{
  "id": "user_123",
  "username": "johndoe",
  "email": "john@example.com",
  "name": "John Doe",
  "avatarUrl": "https://github.com/johndoe.png",
  "preferences": {
    "emailNotifications": true,
    "securityAlerts": true,
    "weeklyDigest": false,
    "theme": "DARK"
  }
}
```

#### Get User Alerts
```http
GET /users/me/alerts?unread=true
```

**Response:**
```json
{
  "alerts": [
    {
      "id": "alert_789",
      "type": "VULNERABILITY_DETECTED",
      "severity": "HIGH",
      "title": "New vulnerability detected in lodash",
      "message": "A high-severity vulnerability was detected in lodash v4.17.20",
      "projectId": "proj_123",
      "createdAt": "2024-01-15T09:15:00Z",
      "readAt": null,
      "actionUrl": "/projects/facebook/react/vulnerabilities"
    }
  ]
}
```

### Webhook Endpoints

#### Project Health Updated
```http
POST /webhooks/project-health
```

**Payload:**
```json
{
  "event": "project.health.updated",
  "timestamp": "2024-01-15T10:30:00Z",
  "data": {
    "projectId": "proj_123",
    "fullName": "facebook/react",
    "previousScore": 94.8,
    "currentScore": 95.2,
    "changes": {
      "securityScore": {
        "from": 97.5,
        "to": 98.1
      }
    }
  }
}
```

## Rate Limits

### Default Limits
- **Authenticated requests**: 5,000 requests per hour
- **Unauthenticated requests**: 100 requests per hour
- **Search requests**: 1,000 requests per hour

### Headers
```http
X-RateLimit-Limit: 5000
X-RateLimit-Remaining: 4999
X-RateLimit-Reset: 1642248000
```

## Error Handling

### Error Response Format
```json
{
  "error": {
    "code": "PROJECT_NOT_FOUND",
    "message": "The requested project could not be found",
    "details": {
      "owner": "facebook",
      "name": "nonexistent-repo"
    }
  }
}
```

### Common Error Codes
- `400 BAD_REQUEST`: Invalid request parameters
- `401 UNAUTHORIZED`: Authentication required
- `403 FORBIDDEN`: Insufficient permissions
- `404 NOT_FOUND`: Resource not found
- `429 RATE_LIMITED`: Rate limit exceeded
- `500 INTERNAL_ERROR`: Server error

## SDKs and Libraries

### JavaScript/TypeScript
```bash
npm install @oss-health/sdk
```

```typescript
import { OSSHealthClient } from '@oss-health/sdk';

const client = new OSSHealthClient({
  apiKey: 'your-api-key',
  baseUrl: 'https://api.oss-health.dev'
});

const project = await client.getProject('facebook', 'react');
const health = await client.getProjectHealth('facebook', 'react');
```

### Python
```bash
pip install oss-health-sdk
```

```python
from oss_health import OSSHealthClient

client = OSSHealthClient(api_key='your-api-key')
project = client.get_project('facebook', 'react')
health = client.get_project_health('facebook', 'react')
```

### Go
```bash
go get github.com/oss-health/go-sdk
```

```go
import "github.com/oss-health/go-sdk"

client := osshealth.NewClient("your-api-key")
project, err := client.GetProject("facebook", "react")
health, err := client.GetProjectHealth("facebook", "react")
```