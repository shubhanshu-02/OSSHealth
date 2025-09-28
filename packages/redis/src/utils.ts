import { cache, CacheTTL } from './index'

/**
 * Cache-aside pattern implementation
 * Tries to get data from cache first, if not found, executes the function and caches the result
 */
export async function cacheAside<T>(
  key: string,
  fetchFunction: () => Promise<T>,
  ttl: number = CacheTTL.MEDIUM
): Promise<T> {
  // Try to get from cache first
  const cached = await cache.get<T>(key)
  if (cached !== null) {
    return cached
  }

  // If not in cache, fetch the data
  const data = await fetchFunction()
  
  // Cache the result
  await cache.set(key, data, ttl)
  
  return data
}

/**
 * Write-through pattern implementation
 * Updates both cache and data source simultaneously
 */
export async function writeThrough<T>(
  key: string,
  data: T,
  updateFunction: (data: T) => Promise<T>,
  ttl: number = CacheTTL.MEDIUM
): Promise<T> {
  // Update the data source
  const updatedData = await updateFunction(data)
  
  // Update the cache
  await cache.set(key, updatedData, ttl)
  
  return updatedData
}

/**
 * Write-behind pattern implementation
 * Updates cache immediately and schedules data source update
 */
export async function writeBehind<T>(
  key: string,
  data: T,
  updateFunction: (data: T) => Promise<void>,
  ttl: number = CacheTTL.MEDIUM
): Promise<void> {
  // Update cache immediately
  await cache.set(key, data, ttl)
  
  // Schedule background update (in a real implementation, this would use a job queue)
  setImmediate(async () => {
    try {
      await updateFunction(data)
    } catch (error) {
      console.error('Write-behind update failed:', error)
      // In production, you might want to retry or log this failure
    }
  })
}

/**
 * Invalidate cache entries by pattern
 */
export async function invalidatePattern(pattern: string): Promise<number> {
  return await cache.deletePattern(pattern)
}

/**
 * Memoization decorator for functions
 */
export function memoize<T extends (...args: any[]) => Promise<any>>(
  fn: T,
  keyGenerator: (...args: Parameters<T>) => string,
  ttl: number = CacheTTL.MEDIUM
): T {
  return (async (...args: Parameters<T>) => {
    const key = keyGenerator(...args)
    
    return await cacheAside(
      key,
      () => fn(...args),
      ttl
    )
  }) as T
}

/**
 * Rate limiting using Redis
 */
export async function rateLimit(
  key: string,
  limit: number,
  windowSeconds: number
): Promise<{ allowed: boolean; remaining: number; resetTime: number }> {
  const current = await cache.get<number>(key) || 0
  const resetTime = Math.floor(Date.now() / 1000) + windowSeconds
  
  if (current >= limit) {
    return {
      allowed: false,
      remaining: 0,
      resetTime
    }
  }
  
  const newCount = current + 1
  await cache.set(key, newCount, windowSeconds)
  
  return {
    allowed: true,
    remaining: limit - newCount,
    resetTime
  }
}

/**
 * Distributed lock implementation
 */
export async function acquireLock(
  lockKey: string,
  ttlSeconds: number = 30
): Promise<string | null> {
  const lockValue = `lock_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  
  try {
    const result = await cache.set(lockKey, lockValue, ttlSeconds)
    return result ? lockValue : null
  } catch (error) {
    console.error('Failed to acquire lock:', error)
    return null
  }
}

/**
 * Release distributed lock
 */
export async function releaseLock(lockKey: string, lockValue: string): Promise<boolean> {
  try {
    const currentValue = await cache.get<string>(lockKey)
    if (currentValue === lockValue) {
      await cache.del(lockKey)
      return true
    }
    return false
  } catch (error) {
    console.error('Failed to release lock:', error)
    return false
  }
}