import { Octokit } from 'octokit';
import { PrismaClient } from '@prisma/client';
import { logger } from '../utils/logger';
import { RateLimiter } from '../utils/rateLimiter';
import { EventEmitter } from 'events';

interface GitHubCollectorConfig {
  token: string;
  rateLimit: {
    maxRequests: number;
    windowMs: number;
  };
}

interface ProjectData {
  owner: string;
  name: string;
  fullName: string;
  description?: string;
  url: string;
  language?: string;
  stars: number;
  forks: number;
  openIssues: number;
  createdAt: Date;
  updatedAt: Date;
  pushedAt?: Date;
}

export class GitHubCollector extends EventEmitter {
  private octokit: Octokit;
  private prisma: PrismaClient;
  private rateLimiter: RateLimiter;
  private isRunning = false;

  constructor(config: GitHubCollectorConfig) {
    super();
    
    this.octokit = new Octokit({
      auth: config.token,
    });
    
    this.prisma = new PrismaClient();
    this.rateLimiter = new RateLimiter(
      config.rateLimit.maxRequests,
      config.rateLimit.windowMs
    );
  }

  async start() {
    if (this.isRunning) return;
    
    this.isRunning = true;
    logger.info('🐙 GitHub Collector started');

    // Start collecting trending repositories
    this.startTrendingCollection();
    
    // Start collecting repository updates
    this.startRepositoryUpdates();
    
    // Start collecting contributor data
    this.startContributorCollection();
  }

  async stop() {
    this.isRunning = false;
    await this.prisma.$disconnect();
    logger.info('🐙 GitHub Collector stopped');
  }

  private async startTrendingCollection() {
    const collectTrending = async () => {
      try {
        logger.info('Collecting trending repositories...');
        
        const languages = ['javascript', 'typescript', 'python', 'java', 'go', 'rust', 'cpp'];
        
        for (const language of languages) {
          await this.rateLimiter.acquire();
          
          const { data } = await this.octokit.rest.search.repos({
            q: `language:${language} stars:>100 pushed:>2023-01-01`,
            sort: 'stars',
            order: 'desc',
            per_page: 100,
          });

          for (const repo of data.items) {
            await this.processRepository(repo);
          }
        }
        
        logger.info('✅ Trending repositories collection completed');
      } catch (error) {
        logger.error('❌ Error collecting trending repositories:', error);
      }
    };

    // Run immediately and then every 6 hours
    await collectTrending();
    setInterval(collectTrending, 6 * 60 * 60 * 1000);
  }

  private async startRepositoryUpdates() {
    const updateRepositories = async () => {
      try {
        logger.info('Updating existing repositories...');
        
        // Get repositories that need updates (older than 1 hour)
        const repositories = await this.prisma.project.findMany({
          where: {
            updatedAt: {
              lt: new Date(Date.now() - 60 * 60 * 1000),
            },
          },
          take: 100,
          orderBy: {
            updatedAt: 'asc',
          },
        });

        for (const repo of repositories) {
          await this.updateRepository(repo.owner, repo.name);
        }
        
        logger.info(`✅ Updated ${repositories.length} repositories`);
      } catch (error) {
        logger.error('❌ Error updating repositories:', error);
      }
    };

    // Run every 30 minutes
    setInterval(updateRepositories, 30 * 60 * 1000);
  }

  private async startContributorCollection() {
    const collectContributors = async () => {
      try {
        logger.info('Collecting contributor data...');
        
        // Get projects that need contributor updates
        const projects = await this.prisma.project.findMany({
          where: {
            contributors: {
              none: {},
            },
          },
          take: 50,
        });

        for (const project of projects) {
          await this.collectProjectContributors(project.owner, project.name);
        }
        
        logger.info(`✅ Collected contributors for ${projects.length} projects`);
      } catch (error) {
        logger.error('❌ Error collecting contributors:', error);
      }
    };

    // Run every 2 hours
    setInterval(collectContributors, 2 * 60 * 60 * 1000);
  }

  private async processRepository(repoData: any): Promise<void> {
    try {
      const projectData: ProjectData = {
        owner: repoData.owner.login,
        name: repoData.name,
        fullName: repoData.full_name,
        description: repoData.description,
        url: repoData.html_url,
        language: repoData.language,
        stars: repoData.stargazers_count,
        forks: repoData.forks_count,
        openIssues: repoData.open_issues_count,
        createdAt: new Date(repoData.created_at),
        updatedAt: new Date(repoData.updated_at),
        pushedAt: repoData.pushed_at ? new Date(repoData.pushed_at) : undefined,
      };

      await this.prisma.project.upsert({
        where: {
          fullName: projectData.fullName,
        },
        update: {
          description: projectData.description,
          stars: projectData.stars,
          forks: projectData.forks,
          openIssues: projectData.openIssues,
          updatedAt: projectData.updatedAt,
          pushedAt: projectData.pushedAt,
        },
        create: {
          ...projectData,
          platform: 'GITHUB',
        },
      });

      this.emit('repository:processed', projectData);
      
    } catch (error) {
      logger.error(`❌ Error processing repository ${repoData.full_name}:`, error);
    }
  }

  private async updateRepository(owner: string, name: string): Promise<void> {
    try {
      await this.rateLimiter.acquire();
      
      const { data: repo } = await this.octokit.rest.repos.get({
        owner,
        repo: name,
      });

      await this.processRepository(repo);
      
    } catch (error) {
      logger.error(`❌ Error updating repository ${owner}/${name}:`, error);
    }
  }

  private async collectProjectContributors(owner: string, name: string): Promise<void> {
    try {
      await this.rateLimiter.acquire();
      
      const { data: contributors } = await this.octokit.rest.repos.listContributors({
        owner,
        repo: name,
        per_page: 100,
      });

      const project = await this.prisma.project.findUnique({
        where: { fullName: `${owner}/${name}` },
      });

      if (!project) return;

      for (const contributor of contributors) {
        // Create or update contributor
        const contributorRecord = await this.prisma.contributor.upsert({
          where: {
            username_platform: {
              username: contributor.login,
              platform: 'GITHUB',
            },
          },
          update: {
            contributionCount: contributor.contributions,
          },
          create: {
            username: contributor.login,
            avatarUrl: contributor.avatar_url,
            platform: 'GITHUB',
            contributionCount: contributor.contributions,
            contributionTypes: ['CODE'],
          },
        });

        // Link contributor to project
        await this.prisma.projectContributor.upsert({
          where: {
            projectId_contributorId: {
              projectId: project.id,
              contributorId: contributorRecord.id,
            },
          },
          update: {
            contributionCount: contributor.contributions,
          },
          create: {
            projectId: project.id,
            contributorId: contributorRecord.id,
            contributionCount: contributor.contributions,
          },
        });
      }

      this.emit('contributors:collected', { owner, name, count: contributors.length });
      
    } catch (error) {
      logger.error(`❌ Error collecting contributors for ${owner}/${name}:`, error);
    }
  }

  async collectRepositoryDetails(owner: string, name: string) {
    try {
      await this.rateLimiter.acquire();
      
      // Get repository details
      const { data: repo } = await this.octokit.rest.repos.get({
        owner,
        repo: name,
      });

      // Get releases
      const { data: releases } = await this.octokit.rest.repos.listReleases({
        owner,
        repo: name,
        per_page: 10,
      });

      // Get languages
      const { data: languages } = await this.octokit.rest.repos.listLanguages({
        owner,
        repo: name,
      });

      // Process and store all data
      await this.processRepository(repo);
      await this.processReleases(repo.id, releases);
      
      return {
        repository: repo,
        releases,
        languages,
      };
      
    } catch (error) {
      logger.error(`❌ Error collecting details for ${owner}/${name}:`, error);
      throw error;
    }
  }

  private async processReleases(projectId: string, releases: any[]): Promise<void> {
    for (const release of releases) {
      try {
        await this.prisma.release.upsert({
          where: {
            projectId_tagName: {
              projectId,
              tagName: release.tag_name,
            },
          },
          update: {
            name: release.name || release.tag_name,
            description: release.body,
            publishedAt: new Date(release.published_at),
            isPrerelease: release.prerelease,
          },
          create: {
            projectId,
            tagName: release.tag_name,
            name: release.name || release.tag_name,
            description: release.body,
            publishedAt: new Date(release.published_at),
            isPrerelease: release.prerelease,
          },
        });

        // Process release assets
        for (const asset of release.assets) {
          await this.prisma.releaseAsset.upsert({
            where: {
              id: asset.id.toString(),
            },
            update: {
              downloadCount: asset.download_count,
            },
            create: {
              id: asset.id.toString(),
              releaseId: release.id.toString(),
              name: asset.name,
              downloadCount: asset.download_count,
              size: asset.size,
              contentType: asset.content_type,
            },
          });
        }
      } catch (error) {
        logger.error(`❌ Error processing release ${release.tag_name}:`, error);
      }
    }
  }
}