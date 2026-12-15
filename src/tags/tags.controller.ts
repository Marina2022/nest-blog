import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { CreateTagDto } from './dtos/create-tag.dto';
import { TagsService } from './providers/tags.service';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller('tags')
export class TagsController {
  constructor(private readonly tagsService: TagsService) {}

  @ApiOperation({
    summary: 'Gets the posts',
    description: 'Gets all the posts',
  })
  @ApiResponse({
    status: 200,
  })
  @Get()
  public getTags() {
    return this.tagsService.findAll();
  }

  @ApiOperation({
    summary: 'Creates a tag',
    description: 'Creates a tag, send a body please',
  })
  @ApiResponse({
    status: 201,
    description: 'Tag successfully created',
  })
  @Post()
  public createTag(@Body() createTagDto: CreateTagDto) {
    return this.tagsService.createTag(createTagDto);
  }

  @ApiOperation({
    summary: 'Creates a tag',
    description: 'Creates a tag, send a body please',
  })
  @ApiResponse({
    status: 201,
    description: 'Tag successfully created',
  })
  @Delete('/:id')
  public deleteTag(@Param('id', ParseIntPipe) id: number) {
    return this.tagsService.deleteTag(id);
  }

  @Delete('soft-delete/:id')
  public softDeleteTag(@Param('id', ParseIntPipe) id: number) {
    return this.tagsService.softDeleteTag(id);
  }
}
