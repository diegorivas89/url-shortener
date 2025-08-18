import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Urls, UrlsDocument } from '../storage/urls.schema';
import { CreateUrlDto } from './dto/create-url.dto';
import { UrlValidatorService } from './validators/url.validator';
import { StorageService } from '../storage/storage.service';
import { HashService } from '../hash/hash.service';
import { UrlDto } from '../storage/url.dto';

@Injectable()
export class UrlsService {
  private readonly logger = new Logger(UrlsService.name);

  constructor(
    @InjectModel(Urls.name) private urlModel: Model<UrlsDocument>,
    private urlValidatorService: UrlValidatorService,
    private storageService: StorageService,
    private hashService: HashService,
  ) {}

  /**
   * Create a short URL
   * @param createUrlDto - The URL to create a short URL for
   * @returns The created short URL
   */
  async createShortUrl(createUrlDto: CreateUrlDto): Promise<UrlDto> {
    // Validate URL format
    const validation = this.urlValidatorService.validateUrl(createUrlDto.originalUrl);

    if (!validation.isValid) {
      throw new BadRequestException({
        message: 'Invalid URL format',
        errors: validation.errors
      });
    }

    // Use normalized URL if available
    const originalUrl = validation.normalizedUrl || createUrlDto.originalUrl;

    const shortCode = await this.generateUniqueShortCode();

    this.logger.log(`Generated unique shortCode: ${shortCode} for URL: ${originalUrl}`);

    const url = await this.storageService.createUrl(originalUrl, shortCode);

    return url;
  }

  /**
   * Find a URL by its short code
   * @param shortCode - The short code to search for
   * @returns The found URL
   */
  async findByShortCode(shortCode: string): Promise<UrlDto> {
    this.logger.log(`Searching for shortCode: ${shortCode}`);

    let url = await this.storageService.findUrlByShortCode(shortCode);

    if (!url) {
      this.logger.log(`URL not found for shortCode: ${shortCode}`);
      throw new NotFoundException('URL not found');
    }

    this.logger.log(`Found URL: ${url.originalUrl}`);

    return url;
  }

  /**
   * Generate a unique short code
   * @returns The generated short code
   */
  async generateUniqueShortCode(): Promise<string> {
    let shortCode: string;
    let attempts = 0;
    const maxAttempts = 10;

    do {
      shortCode = await this.hashService.createHash();
      attempts++;

      const existingUrl = await this.storageService.findUrlByShortCode(shortCode);

      if (!existingUrl) {
        return shortCode;
      }

      this.logger.log(`ShortCode ${shortCode} already exists, generating new one... (attempt ${attempts})`);

    } while (attempts < maxAttempts);

    throw new Error('Unable to generate unique shortCode after maximum attempts');
  }
}
