import { Inject, Injectable, RequestTimeoutException } from '@nestjs/common';
import { PutObjectCommand, S3Client } from '@aws-sdk/client-s3';
import uploadsConfig from '../config/upload.config';
import type { ConfigType } from '@nestjs/config';
import * as path from 'path'
import { v4 as uuid } from 'uuid';

@Injectable()
export class UploadToAwsProvider {
  private s3Client: S3Client;

  constructor(
    @Inject(uploadsConfig.KEY)
    private readonly configService: ConfigType<typeof uploadsConfig>,
  ) {
    this.s3Client = new S3Client({
      endpoint: configService.s3Endpoint,
      region: configService.s3Region,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY_ID!,
        secretAccessKey: process.env.S3_SECRET_ACCESS_KEY!,
      },
      forcePathStyle: true,
    });
  }


  private generateFileName(file: Express.Multer.File) {
    // extract file name
    let name = file.originalname.split('.')[0];

    // remove white spaces
    name.replace(/\s/g, '').trim();

    // extract the extension
    const extension = path.extname(file.originalname)

    // generate time stamp
    let timestamp = new Date().getTime().toString().trim()

    // return file uuid - чета дофига предусмотрел,
    // зачем 2 уникальный значения
    return `${name}-${timestamp}-${uuid()}${extension}`
  }


  public async uploadFile(file: Express.Multer.File) {
    let fileName;
    fileName = this.generateFileName(file)
    try {
      const command = new PutObjectCommand({
        Bucket: this.configService.s3Bucket,
        Key: fileName,
        Body: file.buffer,
        ContentType: file.mimetype,
      });
      await this.s3Client.send(command);
      return fileName ;
    } catch (err) {
      throw new RequestTimeoutException(err)
    }
  }
}
