import { Inject, Injectable } from '@nestjs/common';
import { PaginationDto } from '../dtos/pagination-query.dto';
import { ObjectLiteral, Repository } from 'typeorm';

import { type Request } from 'express';
import { REQUEST } from '@nestjs/core';
import { Paginated } from '../interfaces/paginated.interface';

@Injectable()
export class PaginationProvider {
  constructor(
    @Inject(REQUEST)
    private readonly request: Request,
  ) {}

  public async paginateQuery<T extends ObjectLiteral>(
    paginatedQuery: PaginationDto,
    repository: Repository<T>,
  ): Promise<Paginated<T>> {
    const baseUrl = `${this.request.protocol}://${this.request.headers.host}`;
    const newUrl = new URL(this.request.url, baseUrl);

    // meta:
    const totalItems = await repository.count();
    const totalPages = Math.ceil(totalItems / (paginatedQuery.limit ?? 10));
    const itemsPerPage = paginatedQuery.limit;
    const currentPage = paginatedQuery.page ?? 1 ;

    const nextPage =
      paginatedQuery.page === totalPages ? currentPage : currentPage + 1;

    const previousPage =
      paginatedQuery.page === 1 ? currentPage : currentPage - 1;

    const data = await repository.find({
      take: paginatedQuery.limit,
      skip: paginatedQuery.page
        ? (paginatedQuery.page - 1) * (paginatedQuery.limit ?? 10)
        : 0,
    });

    const finalResponse: Paginated<T> = {
      data,
      meta: {
        itemsPerPage,
        totalItems,
        currentPage,
        totalPages,
      },
      links: {
        first: `${newUrl.origin}${newUrl.pathname}?page=1&limit=${paginatedQuery.limit}`,
        last: `${newUrl.origin}${newUrl.pathname}?page=${totalPages}&limit=${paginatedQuery.limit}`,
        current: `${newUrl.origin}${newUrl.pathname}?page=${paginatedQuery.page}&limit=${paginatedQuery.limit}`,
        next: `${newUrl.origin}${newUrl.pathname}?page=${nextPage}&limit=${paginatedQuery.limit}`,
        previous: `${newUrl.origin}${newUrl.pathname}?page=${previousPage}&limit=${paginatedQuery.limit}`,
      },
    };
    return finalResponse;
  }
}
