import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UrlsController } from './urls.controller';
import { UrlsService } from './urls.service';
import { Urls, UrlsSchema } from './urls.schema';
import { UrlValidatorService } from './validators/url.validator';
import { RedisCacheService } from './services/redis-cache.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Urls.name, schema: UrlsSchema }]),
  ],
  controllers: [UrlsController],
  providers: [UrlsService, UrlValidatorService, RedisCacheService],
})
export class UrlsModule {}
