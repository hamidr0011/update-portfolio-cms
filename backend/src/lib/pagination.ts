export function getPagination(page: number, limit: number): { page: number; limit: number; skip: number } {
  const safePage = Number.isFinite(page) && page > 0 ? page : 1;
  const safeLimit = Number.isFinite(limit) ? Math.min(Math.max(limit, 1), 50) : 10;
  return {
    page: safePage,
    limit: safeLimit,
    skip: (safePage - 1) * safeLimit,
  };
}

export function buildPagination(total: number, page: number, limit: number): {
  total: number;
  page: number;
  limit: number;
  pages: number;
} {
  return {
    total,
    page,
    limit,
    pages: Math.ceil(total / limit) || 0,
  };
}

export function computeReadTime(content: string): string {
  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const minutes = Math.max(1, Math.ceil(wordCount / 200));
  return `${minutes} min read`;
}
