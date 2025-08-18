import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Res,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Response } from 'express';
import { UrlsService } from './urls.service';
import { CreateUrlDto } from './dto/create-url.dto';
import { Urls } from '../storage/urls.schema';

@Controller()
export class UrlsController {
  private readonly logger = new Logger(UrlsController.name);

  constructor(private readonly urlService: UrlsService) {}

  @Get(':shortCode')
  async redirect(
    @Param('shortCode') shortCode: string,
    @Res() res: Response,
  ) {
    this.logger.log(`Redirect request for shortCode: ${shortCode}`);
    try {
      const url = await this.urlService.findByShortCode(shortCode);

      return res.redirect(url.originalUrl);
    } catch (error) {
      this.logger.error(`Error redirecting: ${error.message}`, error);
      return res.status(HttpStatus.NOT_FOUND).json({
        message: 'URL not found',
        error: error.message,
      });
    }
  }

  @Post('urls')
  async createShortUrl(@Body() createUrlDto: CreateUrlDto): Promise<Urls> {
    return this.urlService.createShortUrl(createUrlDto);
  }

  @Get('*')
  async handleNotFound(@Res() res: Response) {
    return res.status(HttpStatus.NOT_FOUND).json({
      message: 'Not found',
      error: 'Not found',
    });
  }
}
