import { PostType } from '../enums/postType.enum';
import { PostStatus } from '../enums/postStatus.enum';
import {
  IsArray,
  IsDate,
  IsEnum,
  IsInt,
  IsISO8601,
  IsJSON,
  IsNotEmpty,
  IsOptional,
  IsString,
  IsUrl,
  Matches,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { CreatePostMetaOptionsDto } from '../../meta-options/dtos/metaOption.dto';
import { Type } from 'class-transformer';
import { CreateTagDto } from '../../tags/dtos/create-tag.dto';

export class CreatePostDto {
  @IsString()
  @MinLength(4)
  @MaxLength(512)
  @IsNotEmpty()
  @ApiProperty({
    example: 'The post title',
  })
  title: string;

  @IsEnum(PostType)
  @IsNotEmpty()
  @ApiProperty({
    enum: PostType,
  })
  postType: PostType;

  @IsNotEmpty()
  @IsString()
  @MaxLength(256)
  @Matches(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, {
    message: 'a slug should be letters or numbers',
  })
  @ApiProperty()
  slug: string;

  @IsEnum(PostStatus)
  @IsNotEmpty()
  @ApiProperty({
    enum: PostStatus,
  })
  status: PostStatus;

  @IsString()
  @IsOptional()
  @ApiPropertyOptional()
  content?: string;

  @IsString()
  @IsOptional()
  @IsJSON()
  @ApiPropertyOptional()
  schema?: string;

  @IsString()
  @IsOptional()
  @IsUrl()
  @ApiPropertyOptional()
  @MaxLength(1024)
  featuredImageUrl?: string;

  @IsOptional()
  @IsDate()
  @ApiPropertyOptional()
  publishedOn?: Date;

  @ApiPropertyOptional({
    description: 'Array of tag IDs',
    example: [1, 2],
  })
  @IsOptional()
  @IsArray()
  @IsInt({ each: true })
  tags: number[];

  @ApiPropertyOptional({
    type: 'object',
    properties: {
      metaValue: {
        type: 'string',
        description: 'Metavalue is a JSON string',
        example: '{\"sidebarEnabled\": true}',
      },
    },
  })
  @IsOptional()
  @ValidateNested()
  @Type(() => CreatePostMetaOptionsDto)
  metaOptions?: CreatePostMetaOptionsDto;
}
