import Redis from 'ioredis'

// Global variable to store the Redis client instance
declare global {
  var __redis: Redis | undefined
}

// Create Redis client configuration
const redisConfig = {
  host: process.env.REDIS_HOST || 'localhost',
  port: parseInt(process.env.REDIS_PORT || '6379'),
  password: process.env.REDIS_PASSWORD,
  db: parseInt(process.env.REDIS_DB || '0'),
  retryDelayOnFailover: 100,
  maxRetriesPerRequest: 3,
  lazyConnect: true,
}

// Create a single instance of Redis client
const redis = globalThis.__redis || new Redis(redisConfig)

// In development, store the client on the global object to prevent multiple instances
if (process.env.NODE_ENV === 'development') {
  globalThis.__redis = redis
}

// Cache utilities
export class CacheManager {
  private redis: Redis

  constructor(redisClient: Redis) {
    this.redis = redisClient
  }

  async get<T>(key: string): Promise<T | null> {
    try {
      const value = await this.redis.get(key)
      return value ? JSON.parse(value) : null
    } catch (error) {
      console.error(`Cache get error for key ${key}:`, error)
      return null
    }
  }

  async set(key: string, value: any, ttlSeconds?: number): Promise<boolean> {
    try {
      const serialized = JSON.stringify(value)
      if (ttlSeconds) {
        await this.redis.setex(key, ttlSeconds, serialized)
      } else {
        await this.redis.set(key, serialized)
      }
      return true
    } catch (error) {
      console.error(`Cache set error for key ${key}:`, error)
      return false
    }
  }

  async del(key: string): Promise<boolean> {
    try {
      await this.redis.del(key)
      return true
    } catch (error) {
      console.error(`Cache delete error for key ${key}:`, error)
      return false
    }
  }

  async exists(key: string): Promise<boolean> {
    try {
      const result = await this.redis.exists(key)
      return result === 1
    } catch (error) {
      console.error(`Cache exists error for key ${key}:`, error)
      return false
    }
  }

  async flush(): Promise<boolean> {
    try {
      await this.redis.flushdb()
      return true
    } catch (error) {
      console.error('Cache flush error:', error)
      return false
    }
  }

  // Pattern-based operations
  async keys(pattern: string): Promise<string[]> {
    try {
      return await this.redis.keys(pattern)
    } catch (error) {
      console.error(`Cache keys error for pattern ${pattern}:`, error)
      return []
    }
  }

  async deletePattern(pattern: string): Promise<number> {
    try {
      const keys = await this.redis.keys(pattern)
      if (keys.length > 0) {
        return await this.redis.del(...keys)
      }
      return 0
    } catch (error) {
      console.error(`Cache delete pattern error for ${pattern}:`, error)
      return 0
    }
  }
}

// Simple job queue using Redis lists
export class JobQueue {
  private redis: Redis
  private queueName: string

  constructor(redisClient: Redis, queueName: string) {
    this.redis = redisClient
    this.queueName = queueName
  }

  async push(job: any): Promise<boolean> {
    try {
      const serialized = JSON.stringify({
        id: `job_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        data: job,
        createdAt: new Date().toISOString(),
      })
      await this.redis.lpush(this.queueName, serialized)
      return true
    } catch (error) {
      console.error(`Job queue push error:`, error)
      return false
    }
  }

  async pop(): Promise<any | null> {
    try {
      const result = await this.redis.brpop(this.queueName, 0)
      if (result) {
        return JSON.parse(result[1])
      }
      return null
    } catch (error) {
      console.error(`Job queue pop error:`, error)
      return null
    }
  }

  async length(): Promise<number> {
    try {
      return await this.redis.llen(this.queueName)
    } catch (error) {
      console.error(`Job queue length error:`, error)
      return 0
    }
  }

  async clear(): Promise<boolean> {
    try {
      await this.redis.del(this.queueName)
      return true
    } catch (error) {
      console.error(`Job queue clear error:`, error)
      return false
    }
  }
}

// Create instances
export const cache = new CacheManager(redis)
export const createJobQueue = (queueName: string) => new JobQueue(redis, queueName)

// Common cache keys
export const CacheKeys = {
  PROJECT: (id: string) => `project:${id}`,
  PROJECT_HEALTH: (id: string) => `project_health:${id}`,
  PROJECT_LIST: (page: number, limit: number) => `projects:${page}:${limit}`,
  VULNERABILITY: (id: string) => `vulnerability:${id}`,
  DEPENDENCY: (projectId: string) => `dependencies:${projectId}`,
  USER: (id: string) => `user:${id}`,
  SEARCH_RESULTS: (query: string, page: number) => `search:${query}:${page}`,
  GITHUB_RATE_LIMIT: 'github:rate_limit',
  GITLAB_RATE_LIMIT: 'gitlab:rate_limit',
} as const

// Common job queues
export const JobQueues = {
  PROJECT_ANALYSIS: 'project_analysis',
  VULNERABILITY_SCAN: 'vulnerability_scan',
  DEPENDENCY_UPDATE: 'dependency_update',
  HEALTH_CALCULATION: 'health_calculation',
  DATA_COLLECTION: 'data_collection',
  NOTIFICATION: 'notification',
} as const

// Cache TTL constants (in seconds)
export const CacheTTL = {
  SHORT: 300,      // 5 minutes
  MEDIUM: 1800,    // 30 minutes
  LONG: 3600,      // 1 hour
  VERY_LONG: 86400, // 24 hours
} as const

export * from './utils'
export { redis }
export default redis