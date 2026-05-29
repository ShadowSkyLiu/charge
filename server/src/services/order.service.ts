import prisma from '../config/database';
import { v4 as uuidv4 } from 'uuid';
import { pointsConfig, rechargeConfig } from '../config';
import { userService } from './user.service';
import axios from 'axios';

export class OrderService {
  async createOrder(userId: number, params: { carrier: number; phone: string; productId: number; pointsUsed?: number }) {
    const { carrier, phone, productId, pointsUsed = 0 } = params;

    const product = await prisma.rechargeProduct.findUnique({
      where: { id: BigInt(productId) },
    });

    if (!product) {
      throw new Error('商品不存在');
    }

    if (product.carrier !== carrier) {
      throw new Error('商品与运营商不匹配');
    }

    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    if (pointsUsed > user.totalPoints) {
      throw new Error('积分余额不足');
    }

    const originalAmount = Number(product.originalAmount);
    const discountAmount = Number(product.discountAmount);
    const discountedAmount = originalAmount - discountAmount;

    const maxDeduction = Math.floor((discountedAmount * pointsConfig.maxDeductionRate) / pointsConfig.pointsToYuan);
    const actualPointsUsed = Math.min(pointsUsed, maxDeduction);
    const pointsDeduction = actualPointsUsed * pointsConfig.pointsToYuan;
    const payAmount = discountedAmount - pointsDeduction;

    if (payAmount < 0) {
      throw new Error('支付金额不能为负数');
    }

    const orderId = `ORD${Date.now()}${uuidv4().substring(0, 8).toUpperCase()}`;

    const order = await prisma.order.create({
      data: {
        orderId,
        userId: BigInt(userId),
        carrier,
        phone,
        originalAmount,
        discountRate: product.discountRate,
        discountAmount,
        pointsUsed: actualPointsUsed,
        pointsDeduction,
        payAmount,
        payStatus: 0,
        rechargeStatus: 0,
      },
    });

    const expireTime = new Date(order.createdAt.getTime() + 15 * 60 * 1000);

    return {
      orderId: order.orderId,
      originalAmount,
      discountAmount,
      pointsDeduction,
      payAmount,
      expireTime: expireTime.toISOString(),
    };
  }

  async getOrderList(
    userId: number,
    params: { status?: number; rechargeStatus?: number; page?: number; pageSize?: number }
  ) {
    const { status, rechargeStatus, page = 1, pageSize = 10 } = params;

    const where: any = { userId: BigInt(userId) };

    if (status !== undefined) {
      where.payStatus = status;
    }

    if (rechargeStatus !== undefined) {
      where.rechargeStatus = rechargeStatus;
    }

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.order.count({ where }),
    ]);

    const carrierNames = { 1: '中国电信', 2: '中国联通', 3: '中国移动' };
    const payStatusNames = { 0: '待支付', 1: '已支付', 2: '已退款' };
    const rechargeStatusNames = { 0: '未充值', 1: '充值中', 2: '充值成功', 3: '充值失败' };

    const list = orders.map((order) => ({
      orderId: order.orderId,
      carrier: order.carrier,
      carrierName: carrierNames[order.carrier as keyof typeof carrierNames],
      phone: order.phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2'),
      originalAmount: Number(order.originalAmount),
      payAmount: Number(order.payAmount),
      pointsUsed: order.pointsUsed,
      payStatus: order.payStatus,
      payStatusName: payStatusNames[order.payStatus as keyof typeof payStatusNames],
      rechargeStatus: order.rechargeStatus,
      rechargeStatusName: rechargeStatusNames[order.rechargeStatus as keyof typeof rechargeStatusNames],
      createdAt: order.createdAt.toISOString(),
      successAt: order.successAt ? order.successAt.toISOString() : null,
    }));

    return { list, pagination: { page, pageSize, total } };
  }

  async getOrderDetail(userId: number, orderId: string) {
    const order = await prisma.order.findFirst({
      where: {
        orderId,
        userId: BigInt(userId),
      },
    });

    if (!order) {
      throw new Error('订单不存在');
    }

    const carrierNames = { 1: '中国电信', 2: '中国联通', 3: '中国移动' };
    const payStatusNames = { 0: '待支付', 1: '已支付', 2: '已退款' };
    const rechargeStatusNames = { 0: '未充值', 1: '充值中', 2: '充值成功', 3: '充值失败' };

    return {
      orderId: order.orderId,
      carrier: order.carrier,
      carrierName: carrierNames[order.carrier as keyof typeof carrierNames],
      phone: order.phone,
      originalAmount: Number(order.originalAmount),
      discountAmount: Number(order.discountAmount),
      pointsUsed: order.pointsUsed,
      pointsDeduction: Number(order.pointsDeduction),
      payAmount: Number(order.payAmount),
      payStatus: order.payStatus,
      payStatusName: payStatusNames[order.payStatus as keyof typeof payStatusNames],
      rechargeStatus: order.rechargeStatus,
      rechargeStatusName: rechargeStatusNames[order.rechargeStatus as keyof typeof rechargeStatusNames],
      createdAt: order.createdAt.toISOString(),
      paidAt: order.paidAt ? order.paidAt.toISOString() : null,
      successAt: order.successAt ? order.successAt.toISOString() : null,
    };
  }

  async handlePaymentCallback(orderId: string, _transactionId: string) {
    const order = await prisma.order.findUnique({
      where: { orderId },
    });

    if (!order) {
      throw new Error('订单不存在');
    }

    if (order.payStatus !== 0) {
      return { success: true, message: '订单已处理' };
    }

    await prisma.order.update({
      where: { orderId },
      data: {
        payStatus: 1,
        paidAt: new Date(),
      },
    });

    if (order.pointsUsed > 0) {
      await userService.addPoints(
        order.userId,
        -order.pointsUsed,
        2,
        'order',
        order.id,
        `订单${orderId}使用积分`
      );
    }

    const inviter = await prisma.user.findUnique({
      where: { id: order.userId },
    });

    if (inviter && inviter.inviterId) {
      const rebatePoints = Math.floor(Number(order.originalAmount) * pointsConfig.rechargeRebateRate / pointsConfig.pointsToYuan);
      await userService.addPoints(
        inviter.inviterId,
        rebatePoints,
        3,
        'rebate',
        order.id,
        `好友充值返利`
      );
    }

    this.submitRechargeRequest(orderId);

    return { success: true, message: '支付成功' };
  }

  private async submitRechargeRequest(orderId: string) {
    const order = await prisma.order.findUnique({
      where: { orderId },
    });

    if (!order) {
      throw new Error('订单不存在');
    }

    await prisma.order.update({
      where: { orderId },
      data: { rechargeStatus: 1 },
    });

    try {
      if (rechargeConfig.apiUrl) {
        await axios.post(rechargeConfig.apiUrl, {
          orderId,
          phone: order.phone,
          amount: Number(order.originalAmount),
        });
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));

      await prisma.order.update({
        where: { orderId },
        data: {
          rechargeStatus: 2,
          successAt: new Date(),
        },
      });
    } catch (error) {
      console.error('充值请求提交失败:', error);
      await prisma.order.update({
        where: { orderId },
        data: { rechargeStatus: 3 },
      });
    }
  }
}

export const orderService = new OrderService();
