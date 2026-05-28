import { Context } from 'koa';
import { pointsService } from '../services/points.service';
import { success, error, paginated } from '../utils/response';

export class PointsController {
  async getBalance(ctx: Context) {
    try {
      const userId = ctx.state.user.userId;
      const result = await pointsService.getBalance(userId);
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  async getDetail(ctx: Context) {
    try {
      const userId = ctx.state.user.userId;
      const { type, page, pageSize } = ctx.query as any;

      const result = await pointsService.getDetail(userId, {
        type: type ? parseInt(type) : undefined,
        page: page ? parseInt(page) : 1,
        pageSize: pageSize ? parseInt(pageSize) : 20,
      });

      paginated(ctx, result.list, result.pagination);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }
}

export const pointsController = new PointsController();
