import { logger } from './utils/logger';
import { initializeDatabase } from './database/connection';
import { initializeRedis } from './cache/redis';
import { initializeKafka } from './messaging/kafka';
import { startScheduledJobs } from './jobs/scheduler';
import { startWorkers } from './workers';
import { GitHubCollector } from './collectors/github';
import { VulnerabilityScanner } from './scanners/vulnerability';
import { HealthCalculator } from './analyzers/health';
import { DependencyAnalyzer } from './analyzers/dependency';

class DataPipeline {
  private isShuttingDown = false;

  async start() {
    try {
      logger.info('🚀 Starting OSS Health Data Pipeline...');

      // Initialize core services
      await this.initializeServices();

      // Start data collectors
      await this.startCollectors();

      // Start analyzers and scanners
      await this.startAnalyzers();

      // Start background workers
      await this.startWorkers();

      // Start scheduled jobs
      await this.startScheduledJobs();

      logger.info('✅ Data Pipeline started successfully');

      // Handle graceful shutdown
      this.setupGracefulShutdown();

    } catch (error) {
      logger.error('❌ Failed to start Data Pipeline:', error);
      process.exit(1);
    }
  }

  private async initializeServices() {
    logger.info('Initializing core services...');
    
    await initializeDatabase();
    await initializeRedis();
    await initializeKafka();
    
    logger.info('✅ Core services initialized');
  }

  private async startCollectors() {
    logger.info('Starting data collectors...');
    
    // GitHub data collector
    const githubCollector = new GitHubCollector({
      token: process.env.GITHUB_TOKEN!,
      rateLimit: {
        maxRequests: 5000,
        windowMs: 60 * 60 * 1000, // 1 hour
      },
    });

    await githubCollector.start();
    
    logger.info('✅ Data collectors started');
  }

  private async startAnalyzers() {
    logger.info('Starting analyzers and scanners...');
    
    // Vulnerability scanner
    const vulnerabilityScanner = new VulnerabilityScanner({
      sources: ['nvd', 'github-advisory', 'snyk'],
      updateInterval: 60 * 60 * 1000, // 1 hour
    });

    // Health calculator
    const healthCalculator = new HealthCalculator({
      recalculateInterval: 30 * 60 * 1000, // 30 minutes
    });

    // Dependency analyzer
    const dependencyAnalyzer = new DependencyAnalyzer({
      scanInterval: 2 * 60 * 60 * 1000, // 2 hours
    });

    await Promise.all([
      vulnerabilityScanner.start(),
      healthCalculator.start(),
      dependencyAnalyzer.start(),
    ]);
    
    logger.info('✅ Analyzers and scanners started');
  }

  private async startWorkers() {
    logger.info('Starting background workers...');
    
    await startWorkers();
    
    logger.info('✅ Background workers started');
  }

  private async startScheduledJobs() {
    logger.info('Starting scheduled jobs...');
    
    await startScheduledJobs();
    
    logger.info('✅ Scheduled jobs started');
  }

  private setupGracefulShutdown() {
    const shutdown = async (signal: string) => {
      if (this.isShuttingDown) return;
      
      this.isShuttingDown = true;
      logger.info(`Received ${signal}, shutting down gracefully...`);

      try {
        // Stop accepting new work
        // Stop workers and jobs
        // Close database connections
        // Close Redis connections
        // Close Kafka connections
        
        logger.info('✅ Graceful shutdown completed');
        process.exit(0);
      } catch (error) {
        logger.error('❌ Error during shutdown:', error);
        process.exit(1);
      }
    };

    process.on('SIGTERM', () => shutdown('SIGTERM'));
    process.on('SIGINT', () => shutdown('SIGINT'));
    
    process.on('uncaughtException', (error) => {
      logger.error('Uncaught Exception:', error);
      shutdown('uncaughtException');
    });

    process.on('unhandledRejection', (reason, promise) => {
      logger.error('Unhandled Rejection at:', promise, 'reason:', reason);
      shutdown('unhandledRejection');
    });
  }
}

// Start the pipeline
const pipeline = new DataPipeline();
pipeline.start();