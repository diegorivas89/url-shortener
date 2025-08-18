import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Res,
  HttpStatus,
  Headers,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { UrlsService } from './urls.service';
import { CreateUrlDto } from './dto/create-url.dto';
import { Urls } from '../storage/urls.schema';
import { join } from 'node:path';

@Controller()
export class UrlsController {
  private readonly logger = new Logger(UrlsController.name);

  constructor(private readonly urlService: UrlsService) {}

  /**
   * Redirect to the original URL
   * @param shortCode - The short code to redirect to
   * @param res - The response object
   * @param accept - The accept header
   * @returns The original URL
   */
  @Get(':shortCode')
  async redirect(
    @Param('shortCode') shortCode: string,
    @Res() res: Response,
    @Headers('accept') accept: string,
  ) {
    this.logger.log(`Redirect request for shortCode: ${shortCode}`);
    try {
      const url = await this.urlService.findByShortCode(shortCode);

      return res.redirect(url.originalUrl);
    } catch (error) {
      this.logger.error(`Error redirecting: ${error.message}`, error);
      if (accept && accept.includes('text/html')) {
        return res.status(HttpStatus.NOT_FOUND)
          .sendFile(join(__dirname, '..', '..', '..', '/static/404.html'));
      }

      return res.status(HttpStatus.NOT_FOUND).json({
        message: 'URL not found',
        error: error.message,
      });
    }
  }

  /**
   * Create a short URL
   * @param createUrlDto - The URL to create a short URL for
   * @returns The created short URL
   */
  @Post('urls')
  async createShortUrl(@Body() createUrlDto: CreateUrlDto): Promise<Urls> {
    return this.urlService.createShortUrl(createUrlDto);
  }

  /**
   * Handle not found requests
   * @param res - The response object
   * @returns The 404 page
   */
  @Get('*')
  async handleNotFound(@Res() res: Response) {
    return res.status(HttpStatus.NOT_FOUND).json({
      message: 'Not found',
      error: 'Not found',
    });
  }
}
