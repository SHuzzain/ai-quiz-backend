import { toNumber } from './helpers';

export const getPagination = (page?: unknown, limit?: unknown) => {
  const pageNumber = Math.max(toNumber(page, 1), 1);
  const pageSize = Math.max(toNumber(limit, 20), 1);
  const offset = (pageNumber - 1) * pageSize;
  return { page: pageNumber, limit: pageSize, offset };
};
