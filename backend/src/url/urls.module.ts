import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UrlsController } from './urls.controller';
import { UrlsService } from './urls.service';
import { Urls, UrlsSchema } from '../storage/urls.schema';
import { UrlValidatorService } from './validators/url.validator';
import { HashService } from 'src/hash/hash.service';
import { StorageService } from 'src/storage/storage.service';
import { StorageModule } from 'src/storage/storage.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Urls.name, schema: UrlsSchema }]),
    StorageModule,
  ],
  controllers: [UrlsController],
  providers: [UrlsService, UrlValidatorService, StorageService, HashService],
})
export class UrlsModule {}
