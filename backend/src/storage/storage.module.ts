import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { CacheService } from './cache.service';
import { MongooseModule } from '@nestjs/mongoose';
import { Urls, UrlsSchema } from './urls.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Urls.name, schema: UrlsSchema }]),
  ],
  providers: [StorageService, CacheService],
  exports: [StorageService, CacheService],
})
export class StorageModule {}
