import Router from 'koa-router';
import { orderController } from '../controllers/order.controller';
import { rechargeService } from '../services/recharge.service';
import { success, error } from '../utils/response';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = new Router({ prefix: '/api/order' });

router.post('/create', authMiddleware, orderController.createOrder);
router.get('/list', authMiddleware, orderController.getOrderList);
router.get('/detail/:orderId', authMiddleware, orderController.getOrderDetail);
router.post('/pay', authMiddleware, orderController.initiatePayment);

export default router;
