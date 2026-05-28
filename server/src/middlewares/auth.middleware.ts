import { Context, Next } from 'koa';
import { verifyToken } from '../utils/jwt';
import { error } from '../utils/response';

export const authMiddleware = async (ctx: Context, next: Next) => {
  const authHeader = ctx.headers.authorization;

  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return error(ctx, '未授权，请先登录', 401);
  }

  const token = authHeader.substring(7);

  try {
    const payload = verifyToken(token);
    ctx.state.user = payload;
    await next();
  } catch (err) {
    return error(ctx, 'token无效或已过期', 401);
  }
};
