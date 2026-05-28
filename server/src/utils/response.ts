import { Context } from 'koa';
import { ApiResponse } from '../types/api.type';

export const success = <T>(ctx: Context, data?: T, message = 'success'): void => {
  const response: ApiResponse<T> = {
    code: 0,
    message,
    data,
  };
  ctx.body = response;
};

export const error = (ctx: Context, message: string, code = 1): void => {
  const response: ApiResponse = {
    code,
    message,
  };
  ctx.body = response;
  ctx.status = code === 0 ? 200 : 400;
};

export const paginated = <T>(
  ctx: Context,
  list: T[],
  pagination: { page: number; pageSize: number; total: number }
): void => {
  const response: ApiResponse = {
    code: 0,
    message: 'success',
    data: {
      list,
      pagination: {
        ...pagination,
        totalPages: Math.ceil(pagination.total / pagination.pageSize),
      },
    },
  };
  ctx.body = response;
};
