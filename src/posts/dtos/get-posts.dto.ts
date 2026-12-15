import { IsDate, IsOptional } from 'class-validator';
import { IntersectionType } from '@nestjs/swagger';
import { PaginationDto } from '../../common/pagination/dtos/pagination-query.dto';

class GetPostsBaseDTO {
  @IsDate()
  @IsOptional()
  startDate?: Date;

  @IsDate()
  @IsOptional()
  endDate?: Date;
}

export class GetPostsDTO extends IntersectionType(GetPostsBaseDTO, PaginationDto) {}