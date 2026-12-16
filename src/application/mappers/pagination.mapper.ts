import { PageParams, PageResult } from '../../domain/repositories/pagination';
import { PaginatedOutput } from '../dtos/pagination.dto';

export function toPaginated<T, O>(
  result: PageResult<T>,
  page: PageParams,
  map: (item: T) => O,
): PaginatedOutput<O> {
  return {
    data: result.items.map(map),
    meta: {
      total: result.total,
      page: page.page,
      limit: page.limit,
      totalPages: Math.ceil(result.total / page.limit),
    },
  };
}
