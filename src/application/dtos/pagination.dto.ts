export interface PageQuery {
  page: number;
  limit: number;
}

export interface PaginatedOutput<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}
