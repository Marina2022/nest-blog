import { Inject, Injectable } from '@nestjs/common';
import { CreatePostMetaOptionsDto } from '../dtos/metaOption.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { MetaOption } from '../meta-option.entity';
import { Repository } from 'typeorm';

@Injectable()
export class MetaOptionsService {

  constructor(@InjectRepository(MetaOption) private readonly metaOptionRepository: Repository<MetaOption>,) {}

  public async createMetaOption(createPostMetaOption: CreatePostMetaOptionsDto) {
    const newMetaOption = this.metaOptionRepository.create(createPostMetaOption);
    return await this.metaOptionRepository.save(newMetaOption);
  }
}
