import { Context, Next } from 'koa';
import { error } from '../utils/response';

export const errorMiddleware = async (ctx: Context, next: Next) => {
  try {
    await next();
  } catch (err: any) {
    console.error('Error:', err);
    const status = err.status || 500;
    const message = err.message || '服务器内部错误';

    ctx.status = status;
    error(ctx, message, status);
  }
};
