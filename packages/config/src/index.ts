import { config } from 'dotenv';
import { z } from 'zod';

// Load environment variables
config();

// Environment schema validation
const envSchema = z.object({
  // Node environment
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  
  // Database URLs
  DATABASE_URL: z.string().url(),
  CLICKHOUSE_URL: z.string().url(),
  REDIS_URL: z.string().url(),
  ELASTICSEARCH_URL: z.string().url(),
  
  // API Configuration
  PORT: z.coerce.number().default(4000),
  JWT_SECRET: z.string().min(32),
  ALLOWED_ORIGINS: z.string().default('http://localhost:3000'),
  
  // External API Keys
  GITHUB_TOKEN: z.string().optional(),
  GITLAB_TOKEN: z.string().optional(),
  NVD_API_KEY: z.string().optional(),
  SNYK_TOKEN: z.string().optional(),
  
  // Messaging
  KAFKA_BROKERS: z.string().default('localhost:9092'),
  KAFKA_CLIENT_ID: z.string().default('oss-health-platform'),
  
  // Monitoring
  SENTRY_DSN: z.string().optional(),
  LOG_LEVEL: z.enum(['error', 'warn', 'info', 'debug']).default('info'),
  
  // Email Configuration
  SMTP_HOST: z.string().optional(),
  SMTP_PORT: z.coerce.number().optional(),
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
  
  // Rate Limiting
  GITHUB_RATE_LIMIT: z.coerce.number().default(5000),
  GITLAB_RATE_LIMIT: z.coerce.number().default(2000),
  
  // Background Jobs
  REDIS_QUEUE_URL: z.string().optional(),
  JOB_CONCURRENCY: z.coerce.number().default(5),
  
  // Security
  BCRYPT_ROUNDS: z.coerce.number().default(12),
  SESSION_SECRET: z.string().min(32),
  
  // Frontend URLs
  NEXT_PUBLIC_API_URL: z.string().url().optional(),
  NEXT_PUBLIC_GRAPHQL_ENDPOINT: z.string().url().optional(),
  NEXT_PUBLIC_WS_ENDPOINT: z.string().optional(),
  
  // Analytics
  GOOGLE_ANALYTICS_ID: z.string().optional(),
  MIXPANEL_TOKEN: z.string().optional(),
  
  // Feature Flags
  ENABLE_REAL_TIME_UPDATES: z.coerce.boolean().default(true),
  ENABLE_ML_PREDICTIONS: z.coerce.boolean().default(false),
  ENABLE_ADVANCED_ANALYTICS: z.coerce.boolean().default(true),
});

export type Environment = z.infer<typeof envSchema>;

// Validate and export environment
export const env = envSchema.parse(process.env);

// Database configuration
export const databaseConfig = {
  url: env.DATABASE_URL,
  clickhouseUrl: env.CLICKHOUSE_URL,
  redisUrl: env.REDIS_URL,
  elasticsearchUrl: env.ELASTICSEARCH_URL,
};

// API configuration
export const apiConfig = {
  port: env.PORT,
  jwtSecret: env.JWT_SECRET,
  allowedOrigins: env.ALLOWED_ORIGINS.split(','),
  nodeEnv: env.NODE_ENV,
};

// External API configuration
export const externalApiConfig = {
  github: {
    token: env.GITHUB_TOKEN,
    rateLimit: env.GITHUB_RATE_LIMIT,
  },
  gitlab: {
    token: env.GITLAB_TOKEN,
    rateLimit: env.GITLAB_RATE_LIMIT,
  },
  nvd: {
    apiKey: env.NVD_API_KEY,
  },
  snyk: {
    token: env.SNYK_TOKEN,
  },
};

// Messaging configuration
export const messagingConfig = {
  kafka: {
    brokers: env.KAFKA_BROKERS.split(','),
    clientId: env.KAFKA_CLIENT_ID,
  },
};

// Monitoring configuration
export const monitoringConfig = {
  sentryDsn: env.SENTRY_DSN,
  logLevel: env.LOG_LEVEL,
};

// Email configuration
export const emailConfig = {
  smtp: {
    host: env.SMTP_HOST,
    port: env.SMTP_PORT,
    user: env.SMTP_USER,
    pass: env.SMTP_PASS,
  },
};

// Background job configuration
export const jobConfig = {
  redisUrl: env.REDIS_QUEUE_URL || env.REDIS_URL,
  concurrency: env.JOB_CONCURRENCY,
};

// Security configuration
export const securityConfig = {
  bcryptRounds: env.BCRYPT_ROUNDS,
  sessionSecret: env.SESSION_SECRET,
};

// Feature flags
export const featureFlags = {
  enableRealTimeUpdates: env.ENABLE_REAL_TIME_UPDATES,
  enableMlPredictions: env.ENABLE_ML_PREDICTIONS,
  enableAdvancedAnalytics: env.ENABLE_ADVANCED_ANALYTICS,
};

// Utility function to check if we're in development
export const isDevelopment = () => env.NODE_ENV === 'development';
export const isProduction = () => env.NODE_ENV === 'production';
export const isTest = () => env.NODE_ENV === 'test';