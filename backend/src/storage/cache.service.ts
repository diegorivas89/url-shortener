import { Injectable, Logger } from '@nestjs/common';
import { createClient, RedisClientType } from 'redis';
import { redisConfig, cacheConfig } from '../config/redis.config';
import { UrlDto } from './url.dto';

@Injectable()
export class CacheService {
  private readonly logger = new Logger(CacheService.name);
  private redisClient: RedisClientType;
  private isConnected = false;

  constructor() {
    this.initializeRedis();
  }

  /**
   * Initialize the Redis client
   */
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
   * @param shortCode - The short code to search for
   * @returns The found URL
   */
  async getUrlFromCache(shortCode: string): Promise<UrlDto | null> {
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
   * @param shortCode - The short code to store the URL for
   * @param url - The URL to store in cache
   */
  async setUrlInCache(shortCode: string, url: UrlDto): Promise<void> {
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
}
