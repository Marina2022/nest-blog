import {
  BadRequestException,
  Injectable,
  NotFoundException,
  RequestTimeoutException,
} from '@nestjs/common';
import { UsersService } from '../../users/providers/users.service';
import { Post } from '../post.entity';
import { CreatePostDto } from '../dtos/create-post.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { MetaOption } from '../../meta-options/meta-option.entity';
import { TagsService } from '../../tags/providers/tags.service';
import { PatchPostDto } from '../dtos/patch-post.dto';
import { GetPostsDTO } from '../dtos/get-posts.dto';
import { PaginationProvider } from '../../common/pagination/providers/pagination.provider';
import { Paginated } from '../../common/pagination/interfaces/paginated.interface';
import { CreatePostProvider } from './create-post.provider';
import { type ActiveUserInterface } from '../../auth/interfaces/active-user.interface';

@Injectable()
export class PostsService {
  constructor(
    private readonly usersService: UsersService,
    private readonly createPostProvider: CreatePostProvider,
    private readonly paginationProvider: PaginationProvider,
    private readonly tagsService: TagsService,
    @InjectRepository(Post)
    private readonly postsRepository: Repository<Post>,
    @InjectRepository(MetaOption)
    private readonly metaOptionsRepository: Repository<MetaOption>,
  ) {}

  public async createPost(
    createPostDto: CreatePostDto,
    activeUser: ActiveUserInterface,
  ) {
    return await this.createPostProvider.createPost(createPostDto, activeUser);
  }

  public async updatePost(
    patchPostDto: PatchPostDto,
    activeUser: ActiveUserInterface,
  ) {
    // find the post (throw an error if not found)

    // find the tags
    // Ошибка если не найдены
    // офигеть - проверь еще столько ли тэгов вернулось, сколько id было отправлено

    // update the post
    // ошибка db connection

    // assign the tags

    // save the post
    // ошибка db connection

    // & return

    let updatedPost;
    try {
      updatedPost = await this.postsRepository.findOne({
        where: { id: patchPostDto.id },
      });
    } catch (err) {
      throw new RequestTimeoutException(
        'Not able to update post, please try later',
        { description: 'database connection error', cause: new Error() },
      );
    }

    if (!updatedPost) {
      throw new BadRequestException('Post not found');
    }

    let tagsBeingUpdated;

    if (patchPostDto.tags) {
      try {
        tagsBeingUpdated = await this.tagsService.findByIds(patchPostDto.tags);
      } catch (err) {
        throw new RequestTimeoutException(
          'Not able to update post, please try later',
          { description: 'database connection error', cause: new Error() },
        );
      }

      if (tagsBeingUpdated.length < patchPostDto.tags.length)
        // теги могут повторяться, лучше Set использовать, капец нюансы работы с фронтом.. хотя откуда такой варик возьмется то, если фронт адекватный
        throw new BadRequestException(
          'Some tags not found, check them out and try again',
        );
    }

    // убираем все поля, которые будем апдейтить вручную (relations)
    const { metaOptions, tags, ...fields } = patchPostDto;

    updatedPost = {
      ...updatedPost,
      ...Object.fromEntries(
        Object.entries(fields).filter(([_, value]) => value !== undefined),
      ),
    };

    updatedPost.tags = tagsBeingUpdated;

    try {
      await this.postsRepository.save(updatedPost);
    } catch (err) {
      throw new RequestTimeoutException(
        'Not able to update post, please try later',
        { description: 'database connection error', cause: new Error() },
      );
    }

    return updatedPost;
  }

  //************

  public async findAll(
    postsQuery: GetPostsDTO,
    userId: number | undefined,
  ): Promise<Paginated<Post>> {
    if (userId) {
      // Тут по идее-то надо еще where же делать внутри общего метода с пагинацией, а там просто find
      // where - скажем конфиг с настройками целиком отправлять и добавлять в find, можно же .. гипотетически
      // пока это никак тут не реализовано
      let user;
      try {
        user = await this.usersService.findById(userId);
      } catch (err) {
        throw new RequestTimeoutException();
      }

      if (!user) throw new NotFoundException('Author not found');

      return await this.paginationProvider.paginateQuery<Post>(
        {
          limit: postsQuery.limit,
          page: postsQuery.page,
        },
        this.postsRepository,
      );
    } else {
      return await this.paginationProvider.paginateQuery<Post>(
        {
          limit: postsQuery.limit,
          page: postsQuery.page,
        },
        this.postsRepository,
      );
    }
  }
  public async findOne(id: number) {
    return await this.postsRepository.findOneBy({ id });
  }

  public async deletePost(id: number) {
    // find the post
    // delete the postf
    // delete the metaOption (раньше нельзя, т.к. ее id является foreign ключом внутри post)

    const post = await this.findOne(id);
    if (!post) return 'Нет такого поста';

    await this.postsRepository.delete(id);

    // if (post.metaOptions)
    //   await this.metaOptionsRepository.delete(post.metaOptions.id);
    // return { deleted: true, id };
  }

  public async showReversePostAndOthers(id: number) {
    const post = await this.postsRepository.findOne({
      where: { id },
      relations: {
        metaOptions: true,
      },
    });

    console.log('post = ', post);

    if (!post) return 'Нет такого поста';

    if (!post.metaOptions) return 'нет метаопшенов';

    return await this.metaOptionsRepository.find({
      where: { id: post.metaOptions.id },
      relations: {
        post: true,
      },
    });

    return { deleted: true, id };
  }
}
