import Router from 'koa-router';
import { pointsController } from '../controllers/points.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = new Router({ prefix: '/api/points' });

router.get('/balance', authMiddleware, pointsController.getBalance);
router.get('/detail', authMiddleware, pointsController.getDetail);

export default router;
