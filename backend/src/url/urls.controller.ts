import {
  Controller,
  Post,
  Get,
  Param,
  Body,
  Res,
  HttpStatus,
} from '@nestjs/common';
import { Response } from 'express';
import { UrlsService } from './urls.service';
import { CreateUrlDto } from './dto/create-url.dto';
import { Urls } from './urls.schema';

@Controller()
export class UrlsController {
  constructor(private readonly urlService: UrlsService) {}

  @Get('urls/:shortCode')
  async redirectToOriginal(
    @Param('shortCode') shortCode: string,
    @Res() res: Response,
  ) {
    console.log(`Redirect request for shortCode: ${shortCode}`);
    try {
      return res.json(await this.urlService.findByShortCode(shortCode));
    } catch (error) {
      console.error(`Error redirecting: ${error.message}`);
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
}
