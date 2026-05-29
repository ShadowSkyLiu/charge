import { Context } from 'koa';
import { orderService } from '../services/order.service';
import { userService } from '../services/user.service';
import { wechatPay } from '../utils/wxpay';
import { success, error, paginated } from '../utils/response';

export class OrderController {
  async createOrder(ctx: Context) {
    try {
      const userId = ctx.state.user.userId;
      const params = ctx.request.body as any;

      const result = await orderService.createOrder(userId, params);
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  async getOrderList(ctx: Context) {
    try {
      const userId = ctx.state.user.userId;
      const { status, rechargeStatus, page, pageSize } = ctx.query as any;

      const result = await orderService.getOrderList(userId, {
        status: status ? parseInt(status) : undefined,
        rechargeStatus: rechargeStatus ? parseInt(rechargeStatus) : undefined,
        page: page ? parseInt(page) : 1,
        pageSize: pageSize ? parseInt(pageSize) : 10,
      });

      paginated(ctx, result.list, result.pagination);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  async getOrderDetail(ctx: Context) {
    try {
      const userId = ctx.state.user.userId;
      const { orderId } = ctx.params;

      const result = await orderService.getOrderDetail(userId, orderId);
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  async initiatePayment(ctx: Context) {
    try {
      const userId = ctx.state.user.userId;
      const { orderId } = ctx.request.body as any;

      const order = await orderService.getOrderDetail(userId, orderId);

      if (order.payStatus !== 0) {
        return error(ctx, '订单已支付');
      }

      const user = await userService.getUserInfo(userId);
      const payParams = await wechatPay.unifiedOrder({
        orderId: order.orderId,
        totalFee: order.payAmount,
        openid: user.openid,
        description: `话费充值-${order.phone}`,
      });

      success(ctx, payParams);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  async paymentNotify(ctx: Context) {
    try {
      const xml = ctx.request.body as unknown as string;
      const data = wechatPay.parseXml(xml);

      if (data.return_code === 'SUCCESS') {
        await orderService.handlePaymentCallback(
          data.out_trade_no,
          data.transaction_id
        );
        ctx.body = '<xml><return_code>SUCCESS</return_code></xml>';
      } else {
        ctx.body = '<xml><return_code>FAIL</return_code></xml>';
      }
    } catch (err: any) {
      console.error('支付回调处理失败:', err);
      ctx.body = '<xml><return_code>FAIL</return_code></xml>';
    }
  }
}

export const orderController = new OrderController();
