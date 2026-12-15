import {
  BadRequestException,
  ConflictException,
  Injectable,
  InternalServerErrorException,
  RequestTimeoutException,
} from '@nestjs/common';
import { CreatePostDto } from '../dtos/create-post.dto';
import { UsersService } from '../../users/providers/users.service';
import { PaginationProvider } from '../../common/pagination/providers/pagination.provider';
import { TagsService } from '../../tags/providers/tags.service';
import { InjectRepository } from '@nestjs/typeorm';
import { Post } from '../post.entity';
import { Repository } from 'typeorm';
import { MetaOption } from '../../meta-options/meta-option.entity';
import type { ActiveUserInterface } from '../../auth/interfaces/active-user.interface';

@Injectable()
export class CreatePostProvider {
  constructor(
    private readonly usersService: UsersService,
    private readonly tagsService: TagsService,
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
  ) {}

  public async createPost(
    createPostDto: CreatePostDto,
    activeUser: ActiveUserInterface,
  ) {

    let author
    let tags
    try {
      author = await this.usersService.findById(activeUser.sub);
      tags = await this.tagsService.findByIds(createPostDto.tags);
    } catch (error) {
      throw new RequestTimeoutException("Not able to process the post creation at the moment");
    }

    if (createPostDto.tags.length !== tags.length) throw new BadRequestException("Check your tags, something wrong with them")

    const newPost = this.postsRepository.create({
      ...createPostDto,
      author: author,
      tags,
    });

    try {
      await this.postsRepository.save(newPost);
    } catch (err) {
      throw new ConflictException(err, {
        description: 'Check unique slug',
      });
    }

    return newPost;
  }
}
