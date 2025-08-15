import { Injectable, Logger } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';
import { Urls } from '../urls.schema';
import { redisConfig, cacheConfig } from '../../config/redis.config';

@Injectable()
export class RedisCacheService {
  private readonly logger = new Logger(RedisCacheService.name);
  private redisClient: RedisClientType;
  private isConnected = false;

  constructor() {
    this.initializeRedis();
  }

  private async initializeRedis() {
    try {
      this.redisClient = createClient({
        socket: {
          host: redisConfig.host,
          port: redisConfig.port,
        },
        password: redisConfig.password,
        database: redisConfig.db,
      });

      this.redisClient.on('error', (err) => {
        this.logger.error('Redis Client Error:', err);
        this.isConnected = false;
      });

      this.redisClient.on('connect', () => {
        this.logger.log('Redis Client Connected');
        this.isConnected = true;
      });

      this.redisClient.on('ready', () => {
        this.logger.log('Redis Client Ready');
        this.isConnected = true;
      });

      await this.redisClient.connect();
    } catch (error) {
      this.logger.error('Failed to initialize Redis:', error);
      this.isConnected = false;
    }
  }

  /**
   * Generate cache key for a shortCode
   */
  private generateCacheKey(shortCode: string): string {
    return `${cacheConfig.prefix}${shortCode}`;
  }

  /**
   * Get URL from cache by shortCode
   */
  async getUrlFromCache(shortCode: string): Promise<Urls | null> {
    try {
      if (!this.isConnected) {
        this.logger.warn('Redis not connected, skipping cache');
        return null;
      }

      const cacheKey = this.generateCacheKey(shortCode);
      const cachedUrl = await this.redisClient.get(cacheKey);
      
      if (cachedUrl) {
        this.logger.log(`Cache HIT for shortCode: ${shortCode}`);
        return JSON.parse(cachedUrl);
      }
      
      this.logger.log(`Cache MISS for shortCode: ${shortCode}`);
      return null;
    } catch (error) {
      this.logger.error(`Error getting URL from cache: ${error.message}`);
      return null;
    }
  }

  /**
   * Store URL in cache
   */
  async setUrlInCache(shortCode: string, url: Urls): Promise<void> {
    try {
      if (!this.isConnected) {
        this.logger.warn('Redis not connected, skipping cache');
        return;
      }

      const cacheKey = this.generateCacheKey(shortCode);
      await this.redisClient.setEx(cacheKey, cacheConfig.ttl, JSON.stringify(url));
      this.logger.log(`URL cached for shortCode: ${shortCode}`);
    } catch (error) {
      this.logger.error(`Error setting URL in cache: ${error.message}`);
    }
  }

  /**
   * Remove URL from cache
   */
  async removeUrlFromCache(shortCode: string): Promise<void> {
    try {
      if (!this.isConnected) {
        this.logger.warn('Redis not connected, skipping cache');
        return;
      }

      const cacheKey = this.generateCacheKey(shortCode);
      await this.redisClient.del(cacheKey);
      this.logger.log(`URL removed from cache for shortCode: ${shortCode}`);
    } catch (error) {
      this.logger.error(`Error removing URL from cache: ${error.message}`);
    }
  }

  /**
   * Clear all URL cache
   */
  async clearAllUrlCache(): Promise<void> {
    try {
      if (!this.isConnected) {
        this.logger.warn('Redis not connected, skipping cache');
        return;
      }

      const keys = await this.redisClient.keys(`${cacheConfig.prefix}*`);
      if (keys.length > 0) {
        await this.redisClient.del(keys);
        this.logger.log(`Cleared ${keys.length} cached URLs`);
      }
    } catch (error) {
      this.logger.error(`Error clearing URL cache: ${error.message}`);
    }
  }

  /**
   * Get cache statistics
   */
  async getCacheStats(): Promise<{ keys: number; memory: string }> {
    try {
      if (!this.isConnected) {
        return { keys: 0, memory: 'Not connected' };
      }

      const keys = await this.redisClient.keys(`${cacheConfig.prefix}*`);
      const info = await this.redisClient.info('memory');
      
      // Parse memory info to get used memory
      const usedMemoryMatch = info.match(/used_memory_human:(\S+)/);
      const memory = usedMemoryMatch ? usedMemoryMatch[1] : 'Unknown';

      return {
        keys: keys.length,
        memory
      };
    } catch (error) {
      this.logger.error(`Error getting cache stats: ${error.message}`);
      return { keys: 0, memory: 'Error' };
    }
  }

  /**
   * Check if cache is healthy
   */
  async isHealthy(): Promise<boolean> {
    try {
      if (!this.isConnected) {
        return false;
      }
      
      await this.redisClient.ping();
      return true;
    } catch (error) {
      this.logger.error(`Cache health check failed: ${error.message}`);
      return false;
    }
  }

  /**
   * Gracefully close Redis connection
   */
  async onModuleDestroy() {
    if (this.redisClient && this.isConnected) {
      await this.redisClient.quit();
      this.logger.log('Redis connection closed');
    }
  }
}
