import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { PostsService } from './providers/posts.service';
import { ApiOperation, ApiResponse, ApiTags } from '@nestjs/swagger';
import { CreatePostDto } from './dtos/create-post.dto';
import { PatchPostDto } from './dtos/patch-post.dto';
import { GetPostsDTO } from './dtos/get-posts.dto';
import { ActiveUser } from '../auth/decorator/auth/active-user.decorator';
import { type ActiveUserInterface } from '../auth/interfaces/active-user.interface';
import { Auth } from '../auth/decorator/auth/auth.decorator';
import { AuthType } from '../auth/enums/auth-type.enum';

@ApiTags('posts')
@Controller('posts')
export class PostsController {
  constructor(private postsService: PostsService) {}

  // posts/:userId
  @Auth([AuthType.None])
  @Get('{/:userId}')
  public getPosts(
    @Param('userId', ParseIntPipe) userId: number | undefined,
    @Query() postsQuery: GetPostsDTO,
  ) {
    console.log('postsQuery = ', postsQuery);
    return this.postsService.findAll(postsQuery, userId);
  }

  @ApiOperation({
    summary: 'Creates a post',
    description: 'Creates a post, send a body please',
  })
  @ApiResponse({
    status: 201,
    description: 'Post successfully created',
  })
  @Post()
  public createPost(
    @ActiveUser() activeUser: ActiveUserInterface,
    @Body() createPostDto: CreatePostDto,
  ) {
    return this.postsService.createPost(createPostDto, activeUser);
  }

  @ApiOperation({
    summary: 'Update a post',
    description: 'Updates a post, send properties to update',
  })
  @ApiResponse({
    status: 200,
    description: 'Post successfully updated',
  })
  @Patch()
  public updatePost(
    @Body() patchPostDto: PatchPostDto,
    @ActiveUser() activeUser: ActiveUserInterface,
  ) {
    return this.postsService.updatePost(patchPostDto, activeUser);
  }

  @ApiOperation({
    summary: 'Deletes a post',
    description: 'Deletes a post, send an id please',
  })
  @ApiResponse({
    status: 200,
    description: 'Deleted successfully',
  })
  @Delete('/:postId')
  public deletePost(@Param('postId', ParseIntPipe) postId: number) {
    //return this.postsService.showReversePostAndOthers(postId);
    return this.postsService.deletePost(postId);
  }
}
