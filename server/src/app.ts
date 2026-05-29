import Koa from 'koa';
import bodyParser from 'koa-bodyparser';
import cors from '@koa/cors';
import dotenv from 'dotenv';
import { loggerMiddleware } from './middlewares/logger.middleware';
import { errorMiddleware } from './middlewares/error.middleware';
import userRoutes from './routes/user.routes';
import orderRoutes from './routes/order.routes';
import pointsRoutes from './routes/points.routes';
import inviteRoutes from './routes/invite.routes';
import productRoutes from './routes/product.routes';
import paymentRoutes from './routes/payment.routes';

dotenv.config();

const app = new Koa();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(bodyParser());
app.use(loggerMiddleware);
app.use(errorMiddleware);

app.use(userRoutes.routes()).use(userRoutes.allowedMethods());
app.use(orderRoutes.routes()).use(orderRoutes.allowedMethods());
app.use(pointsRoutes.routes()).use(pointsRoutes.allowedMethods());
app.use(inviteRoutes.routes()).use(inviteRoutes.allowedMethods());
app.use(productRoutes.routes()).use(productRoutes.allowedMethods());
app.use(paymentRoutes.routes()).use(paymentRoutes.allowedMethods());

app.use(async (ctx) => {
  ctx.body = {
    code: 0,
    message: '欢迎使用话费等灯小程序后端服务',
    version: '1.0.0',
  };
});

app.listen(PORT, () => {
  console.log(`🚀 Server is running on http://localhost:${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/api`);
});

export default app;
