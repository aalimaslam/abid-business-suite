import { PrismaClient } from "@prisma/client"
import redis from "@/lib/redis"

// PrismaClient is attached to the `global` object in development to prevent
// exhausting your database connection limit.
const globalForPrisma = global as unknown as { prisma: PrismaClient }

const prismaClientSingleton = () => {
  return new PrismaClient({
    datasources: {
      db: {
        url: process.env.DATABASE_URL,
      },
    },
    log: process.env.NODE_ENV === 'development' ? ['query', 'error', 'warn'] : ['error'],
  })
}

export const prisma = globalForPrisma.prisma ?? prismaClientSingleton()

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma

// Add query performance monitoring
prisma.$use(async (params, next) => {
  const start = Date.now()
  const result = await next(params)
  const duration = Date.now() - start

  if (duration > 1000) {
    console.warn(`Slow query detected: ${params.model}.${params.action} took ${duration}ms`)
  }

  return result
})

/**
 * Database middleware for connection management with retries
 */
export async function withDatabaseConnection<T>(
  operation: () => Promise<T>,
  retries: number = 3
): Promise<T> {
  let lastError: Error | null = null

  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      return await operation()
    } catch (error: any) {
      lastError = error

      // Check if it's a connection-related error (Prisma codes)
      if (error.code === 'P1017' || error.code === 'P2024' || error.message?.includes('connection')) {
        console.warn(`Database connection attempt ${attempt} failed:`, error.message)

        if (attempt < retries) {
          // Exponential backoff
          const delay = Math.pow(2, attempt) * 1000
          await new Promise(resolve => setTimeout(resolve, delay))
          continue
        }
      }
      throw error
    }
  }
  throw lastError!
}

/**
 * Optimized query wrapper with error handling
 */
export async function safeQuery<T>(
  queryFn: () => Promise<T>,
  fallback?: T
): Promise<T | null> {
  try {
    return await withDatabaseConnection(queryFn)
  } catch (error) {
    console.error('Database query failed:', error)
    return fallback ?? null
  }
}

/**
 * Optimized database utilities with multi-level caching
 */
export class OptimizedDB {
  private static instance: OptimizedDB
  private cache = new Map<string, { data: any; timestamp: number; ttl: number }>()

  static getInstance(): OptimizedDB {
    if (!OptimizedDB.instance) {
      OptimizedDB.instance = new OptimizedDB()
    }
    return OptimizedDB.instance
  }

  /**
   * Cached query with Redis and in-memory fallback
   */
  async cachedQuery<T>(
    key: string,
    queryFn: () => Promise<T>,
    ttl: number = 300 // 5 minutes default
  ): Promise<T> {
    // 1. Check in-memory cache
    const cached = this.cache.get(key)
    if (cached && Date.now() - cached.timestamp < cached.ttl * 1000) {
      return cached.data
    }

    // 2. Check Redis cache
    try {
      const redisCached = await redis.get(key)
      if (redisCached) {
        const data = JSON.parse(redisCached)
        this.cache.set(key, { data, timestamp: Date.now(), ttl })
        return data
      }
    } catch (error) {
      console.warn('Redis cache error:', error)
    }

    // 3. Execute query and cache result
    const data = await withDatabaseConnection(queryFn)

    // Cache in memory
    this.cache.set(key, { data, timestamp: Date.now(), ttl })

    // Cache in Redis
    try {
      await redis.setex(key, ttl, JSON.stringify(data))
    } catch (error) {
      console.warn('Redis set error:', error)
    }

    return data
  }

  /**
   * Invalidate cache by pattern
   */
  async invalidateCache(pattern: string): Promise<void> {
    // Clear in-memory
    for (const [key] of this.cache) {
      if (key.includes(pattern)) {
        this.cache.delete(key)
      }
    }

    // Clear Redis
    try {
      const keys = await redis.keys(`*${pattern}*`)
      if (keys.length > 0) {
        await redis.del(...keys)
      }
    } catch (error) {
      console.warn('Redis invalidation error:', error)
    }
  }
}

export const optimizedDB = OptimizedDB.getInstance()

export default prisma
