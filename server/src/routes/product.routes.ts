import Router from 'koa-router';
import { rechargeService } from '../services/recharge.service';
import { success, error } from '../utils/response';

const router = new Router({ prefix: '/api/product' });

router.get('/list', async (ctx) => {
  try {
    const { carrier } = ctx.query as any;
    const products = await rechargeService.getProductList(
      carrier ? parseInt(carrier) : undefined
    );
    success(ctx, { list: products });
  } catch (err: any) {
    error(ctx, err.message);
  }
});

export default router;
