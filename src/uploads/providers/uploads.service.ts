import {
  BadRequestException,
  Injectable,
  RequestTimeoutException,
} from '@nestjs/common';
import { UploadToAwsProvider } from './upload-to-aws.provider';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Uploads } from '../entity.uploads';
import { FileTypes } from '../enums/file-types.enum';

@Injectable()
export class UploadsService {
  constructor(
    @InjectRepository(Uploads)
    private readonly uploadsRepository: Repository<Uploads>,
    private readonly uploadToAWSProvider: UploadToAwsProvider,
  ) {}

  public async uploadFile(file: Express.Multer.File){
    // throw an error for unsupported MIME types

    const supportedMIMEs = [
      'image/jpeg',
      'image/jpeg',
      'image/png',
      'image/gif',
      'image/webp',
    ];

    if (!supportedMIMEs.includes(file.mimetype)) {
      throw new BadRequestException('такие файлы грузить нельзя!');
    }

    // upload to the file to AWS S3
    const fileName = await this.uploadToAWSProvider.uploadFile(file);
    // https://global.s3.cloud.ru/blog123/pict1.jpg

    // new entry in DB
    const newUpload = this.uploadsRepository.create({
      type: FileTypes.IMAGE,
      name: fileName,
      path: fileName,
      mime: 'image/jpeg',
      size: file.size,
    });

    try {
      return await this.uploadsRepository.save(newUpload);
    } catch (err) {
      throw new RequestTimeoutException(err);
    }
  }
}
