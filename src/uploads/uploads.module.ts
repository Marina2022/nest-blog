import { Module } from '@nestjs/common';
import { UploadsController } from './uploads.controller';
import { UploadsService } from './providers/uploads.service';
import { ConfigModule } from '@nestjs/config';
import { UploadToAwsProvider } from './providers/upload-to-aws.provider';
import uploadsConfig from './config/upload.config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Uploads } from './entity.uploads';

@Module({
  controllers: [UploadsController],
  providers: [UploadsService, UploadToAwsProvider],
  imports: [
    ConfigModule.forFeature(uploadsConfig),
    TypeOrmModule.forFeature([Uploads]),
  ],
})

export class UploadsModule {}