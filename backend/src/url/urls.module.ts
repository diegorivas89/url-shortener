import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UrlsController } from './urls.controller';
import { UrlsService } from './urls.service';
import { Urls, UrlsSchema } from '../storage/urls.schema';
import { UrlValidatorService } from './validators/url.validator';
import { HashService } from '../hash/hash.service';
import { StorageService } from '../storage/storage.service';
import { StorageModule } from '../storage/storage.module';
import { HashModule } from '../hash/hash.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Urls.name, schema: UrlsSchema }]),
    StorageModule,
    HashModule,
  ],
  controllers: [UrlsController],
  providers: [UrlsService, UrlValidatorService, StorageService, HashService],
})
export class UrlsModule {}
