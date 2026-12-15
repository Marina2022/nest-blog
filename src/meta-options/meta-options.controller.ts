import { Body, Controller, Post } from '@nestjs/common';
import { MetaOptionsService } from './providers/meta-options.service';
import { CreatePostMetaOptionsDto } from './dtos/metaOption.dto';

@Controller('meta-options')
export class MetaOptionsController {
  constructor(private metaOptionService: MetaOptionsService) {}

  @Post()
  public createMetaOption(
    @Body() createPostMetaOptionDto: CreatePostMetaOptionsDto,
  ) {
    return this.metaOptionService.createMetaOption(createPostMetaOptionDto);
  }
}
