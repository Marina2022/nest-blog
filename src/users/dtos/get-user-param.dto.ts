import { IsInt, IsOptional } from 'class-validator';
import { Type } from 'class-transformer';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class GetUserParamDto {
  @ApiPropertyOptional({
    description: 'Get user by this id',
    example: '123456',
  })
  @IsOptional()
  @IsInt()
  @Type(() => Number)
  id?: number;
}
