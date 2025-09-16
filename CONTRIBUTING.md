# Contributing to OSS Health Platform

Thank you for your interest in contributing to the OSS Health Platform! This document provides guidelines and information for contributors.

## Table of Contents

- [Code of Conduct](#code-of-conduct)
- [Getting Started](#getting-started)
- [Development Setup](#development-setup)
- [Contributing Guidelines](#contributing-guidelines)
- [Pull Request Process](#pull-request-process)
- [Issue Guidelines](#issue-guidelines)
- [Development Workflow](#development-workflow)
- [Testing](#testing)
- [Documentation](#documentation)

## Code of Conduct

This project adheres to a [Code of Conduct](CODE_OF_CONDUCT.md). By participating, you are expected to uphold this code. Please report unacceptable behavior to [conduct@oss-health.dev](mailto:conduct@oss-health.dev).

## Getting Started

### Prerequisites

- Node.js 18+ and npm 9+
- Docker and Docker Compose
- Git
- PostgreSQL 15+ (for local development)
- Redis 7+ (for caching and queues)

### Development Setup

1. **Fork and Clone the Repository**
   ```bash
   git clone https://github.com/your-username/oss-health-platform.git
   cd oss-health-platform
   ```

2. **Install Dependencies**
   ```bash
   npm install
   ```

3. **Set Up Environment Variables**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your configuration
   ```

4. **Start Development Services**
   ```bash
   # Start databases and services
   docker-compose up -d postgres redis clickhouse kafka

   # Run database migrations
   npm run db:migrate

   # Seed the database (optional)
   npm run db:seed
   ```

5. **Start Development Servers**
   ```bash
   # Start all services in development mode
   npm run dev
   ```

   This will start:
   - Web app at http://localhost:3000
   - API server at http://localhost:4000
   - GraphQL Playground at http://localhost:4000/graphql

## Contributing Guidelines

### Types of Contributions

We welcome various types of contributions:

- **Bug Reports**: Help us identify and fix issues
- **Feature Requests**: Suggest new features or improvements
- **Code Contributions**: Implement features, fix bugs, improve performance
- **Documentation**: Improve docs, add examples, write tutorials
- **Testing**: Add test coverage, improve test quality
- **Design**: UI/UX improvements, accessibility enhancements

### Before You Start

1. **Check Existing Issues**: Look for existing issues or discussions about your idea
2. **Create an Issue**: For significant changes, create an issue to discuss the approach
3. **Get Feedback**: Engage with maintainers and community members
4. **Start Small**: Begin with smaller contributions to get familiar with the codebase

## Pull Request Process

### 1. Create a Feature Branch

```bash
git checkout -b feature/your-feature-name
# or
git checkout -b fix/issue-number-description
```

### 2. Make Your Changes

- Follow the existing code style and conventions
- Write clear, concise commit messages
- Add tests for new functionality
- Update documentation as needed

### 3. Test Your Changes

```bash
# Run all tests
npm test

# Run type checking
npm run type-check

# Run linting
npm run lint

# Test specific apps
npm run test --workspace=@oss-health/web
npm run test --workspace=@oss-health/api
```

### 4. Commit Your Changes

We use [Conventional Commits](https://www.conventionalcommits.org/) for commit messages:

```bash
git commit -m "feat: add project health trend visualization"
git commit -m "fix: resolve vulnerability scanner timeout issue"
git commit -m "docs: update API documentation for health endpoints"
```

**Commit Types:**
- `feat`: New features
- `fix`: Bug fixes
- `docs`: Documentation changes
- `style`: Code style changes (formatting, etc.)
- `refactor`: Code refactoring
- `test`: Adding or updating tests
- `chore`: Maintenance tasks

### 5. Push and Create Pull Request

```bash
git push origin feature/your-feature-name
```

Then create a pull request through GitHub with:
- Clear title and description
- Reference to related issues
- Screenshots for UI changes
- Test results and coverage information

### 6. Code Review Process

- Maintainers will review your PR
- Address feedback and make requested changes
- Ensure all CI checks pass
- Once approved, your PR will be merged

## Issue Guidelines

### Bug Reports

When reporting bugs, please include:

```markdown
**Bug Description**
A clear description of what the bug is.

**Steps to Reproduce**
1. Go to '...'
2. Click on '...'
3. Scroll down to '...'
4. See error

**Expected Behavior**
What you expected to happen.

**Actual Behavior**
What actually happened.

**Environment**
- OS: [e.g., macOS 12.0]
- Browser: [e.g., Chrome 96]
- Node.js version: [e.g., 18.0.0]
- App version: [e.g., 1.0.0]

**Additional Context**
Any other context about the problem.
```

### Feature Requests

For feature requests, please include:

```markdown
**Feature Description**
A clear description of the feature you'd like to see.

**Problem Statement**
What problem does this feature solve?

**Proposed Solution**
How do you envision this feature working?

**Alternatives Considered**
Any alternative solutions you've considered.

**Additional Context**
Any other context, mockups, or examples.
```

## Development Workflow

### Project Structure

```
oss-health-platform/
├── apps/
│   ├── web/                 # Next.js frontend
│   ├── api/                 # Backend API
│   ├── data-pipeline/       # Data processing
│   └── ml-engine/           # Machine learning
├── packages/
│   ├── ui/                  # Shared UI components
│   ├── database/            # Database schemas
│   ├── types/               # Shared TypeScript types
│   └── utils/               # Shared utilities
├── docs/                    # Documentation
└── scripts/                 # Build and deployment scripts
```

### Coding Standards

#### TypeScript/JavaScript

- Use TypeScript for all new code
- Follow ESLint and Prettier configurations
- Use meaningful variable and function names
- Add JSDoc comments for public APIs
- Prefer functional programming patterns

```typescript
// Good
interface ProjectHealth {
  overallScore: number;
  securityScore: number;
  maintenanceScore: number;
}

const calculateHealthScore = (metrics: HealthMetrics): number => {
  return (
    metrics.security * 0.25 +
    metrics.maintenance * 0.30 +
    metrics.community * 0.25 +
    metrics.dependencies * 0.20
  );
};

// Bad
const calc = (m: any) => {
  return m.s * 0.25 + m.m * 0.30 + m.c * 0.25 + m.d * 0.20;
};
```

#### React Components

- Use functional components with hooks
- Implement proper TypeScript interfaces for props
- Use meaningful component and prop names
- Implement proper error boundaries

```tsx
// Good
interface ProjectCardProps {
  project: Project;
  onSelect: (project: Project) => void;
  className?: string;
}

export function ProjectCard({ project, onSelect, className }: ProjectCardProps) {
  const handleClick = useCallback(() => {
    onSelect(project);
  }, [project, onSelect]);

  return (
    <div className={cn('project-card', className)} onClick={handleClick}>
      <h3>{project.name}</h3>
      <p>{project.description}</p>
    </div>
  );
}
```

#### Database

- Use Prisma for database operations
- Write efficient queries with proper indexing
- Use transactions for data consistency
- Implement proper error handling

```typescript
// Good
async function updateProjectHealth(
  projectId: string,
  healthData: HealthUpdateData
): Promise<ProjectHealth> {
  return await prisma.$transaction(async (tx) => {
    const health = await tx.projectHealth.update({
      where: { projectId },
      data: healthData,
    });

    await tx.healthTrend.create({
      data: {
        projectHealthId: health.id,
        timestamp: new Date(),
        ...healthData,
      },
    });

    return health;
  });
}
```

### API Design

- Follow RESTful principles for REST APIs
- Use GraphQL best practices for GraphQL APIs
- Implement proper error handling and status codes
- Add comprehensive input validation
- Document all endpoints

### Testing Strategy

#### Unit Tests
- Test individual functions and components
- Mock external dependencies
- Aim for high code coverage
- Use descriptive test names

```typescript
describe('calculateHealthScore', () => {
  it('should calculate correct health score with balanced metrics', () => {
    const metrics = {
      security: 90,
      maintenance: 85,
      community: 80,
      dependencies: 75,
    };

    const score = calculateHealthScore(metrics);
    expect(score).toBe(82.5);
  });

  it('should handle edge case with zero metrics', () => {
    const metrics = {
      security: 0,
      maintenance: 0,
      community: 0,
      dependencies: 0,
    };

    const score = calculateHealthScore(metrics);
    expect(score).toBe(0);
  });
});
```

#### Integration Tests
- Test API endpoints end-to-end
- Test database operations
- Test external service integrations

#### E2E Tests
- Test critical user workflows
- Test across different browsers
- Test responsive design

## Documentation

### Code Documentation

- Add JSDoc comments for public APIs
- Document complex algorithms and business logic
- Include examples in documentation
- Keep documentation up-to-date with code changes

### API Documentation

- Document all GraphQL types and resolvers
- Provide examples for all endpoints
- Document error responses
- Include rate limiting information

### User Documentation

- Write clear setup instructions
- Provide usage examples
- Create troubleshooting guides
- Include screenshots for UI features

## Getting Help

### Community Channels

- **GitHub Discussions**: For general questions and discussions
- **GitHub Issues**: For bug reports and feature requests
- **Discord**: Real-time chat with the community
- **Email**: [support@oss-health.dev](mailto:support@oss-health.dev)

### Maintainer Contact

- **Project Lead**: [@maintainer](https://github.com/maintainer)
- **Technical Lead**: [@tech-lead](https://github.com/tech-lead)

## Recognition

Contributors will be recognized in:

- README.md contributors section
- Release notes for significant contributions
- Annual contributor highlights
- Conference talks and blog posts

## License

By contributing to this project, you agree that your contributions will be licensed under the same license as the project (MIT License).

---

Thank you for contributing to the OSS Health Platform! Your efforts help make the open source ecosystem healthier and more sustainable. 🚀