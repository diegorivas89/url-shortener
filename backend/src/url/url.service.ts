import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { nanoid } from 'nanoid';
import { Url, UrlDocument } from './url.schema';
import { CreateUrlDto } from './dto/create-url.dto';
import { UrlValidatorService } from './validators/url.validator';
import { RedisCacheService } from './services/redis-cache.service';

@Injectable()
export class UrlService {
  constructor(
    @InjectModel(Url.name) private urlModel: Model<UrlDocument>,
    private urlValidatorService: UrlValidatorService,
    private redisCacheService: RedisCacheService,
  ) {}

  async createShortUrl(createUrlDto: CreateUrlDto): Promise<Url> {
    // Validate URL format
    const validation = this.urlValidatorService.validateUrl(createUrlDto.originalUrl);
    
    if (!validation.isValid) {
      throw new BadRequestException({
        message: 'Invalid URL format',
        errors: validation.errors
      });
    }

    // Use normalized URL if available
    const finalUrl = validation.normalizedUrl || createUrlDto.originalUrl;
    
    const shortCode = await this.generateUniqueShortCode();
    
    console.log(`Generated unique shortCode: ${shortCode} for URL: ${finalUrl}`);

    const url = new this.urlModel({
      originalUrl: finalUrl,
      shortCode,
    });

    const savedUrl = await url.save();
    
    // Cache the newly created URL
    await this.redisCacheService.setUrlInCache(shortCode, savedUrl);
    
    return savedUrl;
  }

    async findByShortCode(shortCode: string): Promise<Url> {
    console.log(`Searching for shortCode: ${shortCode}`);
    
    // Try to get URL from cache first
    let url = await this.redisCacheService.getUrlFromCache(shortCode);
    
    if (!url) {
      console.log(`Cache miss, searching database for shortCode: ${shortCode}`);
      url = await this.urlModel.findOne({ shortCode });
      
      if (url) {
        console.log(`URL found in database, caching for shortCode: ${shortCode}`);
        // Cache the URL for future requests
        await this.redisCacheService.setUrlInCache(shortCode, url);
      }
    }
    
    if (!url) {
      console.log(`URL not found for shortCode: ${shortCode}`);
      throw new NotFoundException('URL not found');
    }

    console.log(`Found URL: ${url.originalUrl}, incrementing clicks...`);
    
    // Increment click count in database
    await this.urlModel.updateOne(
      { shortCode },
      { $inc: { clicks: 1 } }
    );
    
    // Update the cached URL with new click count
    url.clicks += 1;
    await this.redisCacheService.setUrlInCache(shortCode, url);
    
    return url;
  }

  async getAllUrls(): Promise<Url[]> {
    return this.urlModel.find().sort({ createdAt: -1 }).exec();
  }

  async shortCodeExists(shortCode: string): Promise<boolean> {
    const existingUrl = await this.urlModel.findOne({ shortCode });
    return !!existingUrl;
  }

  async generateUniqueShortCode(): Promise<string> {
    let shortCode: string;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      shortCode = nanoid(8);
      attempts++;

      const existingUrl = await this.urlModel.findOne({ shortCode });

      if (!existingUrl) {
        return shortCode;
      }

      console.log(`ShortCode ${shortCode} already exists, generating new one... (attempt ${attempts})`);

    } while (attempts < maxAttempts);

    throw new Error('Unable to generate unique shortCode after maximum attempts');
  }
}
