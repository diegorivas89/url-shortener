import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UrlController } from './url.controller';
import { UrlService } from './url.service';
import { Url, UrlSchema } from './url.schema';
import { UrlValidatorService } from './validators/url.validator';
import { RedisCacheService } from './services/redis-cache.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Url.name, schema: UrlSchema }]),
  ],
  controllers: [UrlController],
  providers: [UrlService, UrlValidatorService, RedisCacheService],
})
export class UrlModule {}
