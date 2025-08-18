import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Urls, UrlsDocument } from './urls.schema';
import { UrlDto } from './url.dto';
import { CacheService } from './cache.service';

@Injectable()
export class StorageService {
  private readonly logger = new Logger(StorageService.name);

  constructor(
    @InjectModel(Urls.name) private urlModel: Model<UrlsDocument>,
    private cacheService: CacheService,
  ) {}

  /**
   * Create a URL
   * @param originalUrl - The original URL
   * @param shortCode - The short code to create the URL for
   * @returns The created URL
   */
  async createUrl(originalUrl: string, shortCode: string): Promise<UrlDto> {
    const url = new this.urlModel({
      originalUrl,
      shortCode,
    });

    const savedUrl = await url.save();
    const dto =  new UrlDto(
      savedUrl.originalUrl,
      savedUrl.shortCode,
      savedUrl.createdAt,
      savedUrl.updatedAt
    );

    this.cacheService.setUrlInCache(shortCode, dto);

    return dto;
  }

  /**
   * Find a URL by its short code
   * @param shortCode - The short code to search for
   * @returns The found URL
   */
  async findUrlByShortCode(shortCode: string): Promise<UrlDto> {
    const cachedUrlDto = await this.cacheService.getUrlFromCache(shortCode);

    if (cachedUrlDto) {
      this.logger.log(`Cache HIT: URL found in cache for shortCode: ${shortCode}`);
      return cachedUrlDto;
    }

    this.logger.log(`Cache MISS: URL not found in cache for shortCode: ${shortCode}`);

    const url = await this.urlModel.findOne({ shortCode });

    if (!url) {
      this.logger.log(`URL not found in database for shortCode: ${shortCode}`);
      return null;
    }

    return new UrlDto(
      url.originalUrl,
      url.shortCode,
      url.createdAt,
      url.updatedAt
    );
  }
}
