import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Tag } from '../tag.entity';
import { In, Repository } from 'typeorm';
import { CreateTagDto } from '../dtos/create-tag.dto';

@Injectable()
export class TagsService {
  public constructor(
    @InjectRepository(Tag)
    private readonly tagRepository: Repository<Tag>,
  ) {}

  public async findAll(): Promise<Tag[]> {
    return await this.tagRepository.find();
  }

  public async findByIds(ids: number[]): Promise<Tag[]> {
    return await this.tagRepository.find({ where: { id: In(ids) } });
  }

  public async createTag(createTagDto: CreateTagDto): Promise<Tag> {

    console.log(process.env.NODE_ENV);

    const newTag = this.tagRepository.create(createTagDto);
    return await this.tagRepository.save(newTag);
  }

  public async deleteTag(id: number) {
    await this.tagRepository.delete(id);
    return {
      deleted: true,
      id,
    };
  }

  public async softDeleteTag(id: number) {
    await this.tagRepository.softDelete(id);
    return {
      deleted: true,
      id,
    };
  }
}
