import { IsJSON, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreatePostMetaOptionsDto {
  @IsNotEmpty()
  @IsJSON()
  @ApiProperty()
  metaValue: string;
}