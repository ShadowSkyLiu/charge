import Router from 'koa-router';
import { orderController } from '../controllers/order.controller';

const router = new Router({ prefix: '/api/payment' });

router.post('/notify', orderController.paymentNotify);

export default router;
