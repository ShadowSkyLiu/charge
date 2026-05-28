import prisma from '../config/database';
import { userService } from './user.service';

export class InviteService {
  async getInviteInfo(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    const inviteCode = userService.generateInviteCode(Number(user.id));

    const invites = await prisma.invite.findMany({
      where: { inviterId: BigInt(userId) },
      include: {
        invitee: true,
      },
    });

    let invitePoints = 0;
    let rechargePoints = 0;
    const friends = invites.map((invite) => {
      const points = invite.pointsEarned + invite.firstRechargePoints;
      invitePoints += invite.pointsEarned;
      if (invite.inviteeFirstRecharge === 1) {
        rechargePoints += invite.firstRechargePoints;
      }

      return {
        id: Number(invite.inviteeId),
        nickname: invite.invitee.nickname || '微信用户',
        avatarUrl: invite.invitee.avatarUrl,
        registeredAt: invite.createdAt.toISOString(),
        invitePoints: invite.pointsEarned,
        hasRecharged: invite.inviteeFirstRecharge === 1,
        rechargeAmount: invite.inviteeFirstRecharge === 1 ? 0 : 0,
      };
    });

    return {
      inviteCode,
      inviteCount: invites.length,
      invitePoints,
      rechargePoints,
      totalPoints: invitePoints + rechargePoints,
      friends,
    };
  }

  async getFriendRechargeHistory(userId: number, friendId: number) {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    const invite = await prisma.invite.findFirst({
      where: {
        inviterId: BigInt(userId),
        inviteeId: BigInt(friendId),
      },
    });

    if (!invite) {
      throw new Error('不是您的好友');
    }

    const orders = await prisma.order.findMany({
      where: {
        userId: BigInt(friendId),
        payStatus: 1,
      },
      orderBy: { createdAt: 'desc' },
    });

    let totalRecharge = 0;
    let totalRebate = 0;

    const history = orders.map((order) => {
      const rebate = Math.floor(
        Number(order.originalAmount) * 0.1 / 0.01
      );
      totalRecharge += Number(order.originalAmount);
      totalRebate += rebate;

      return {
        orderId: order.orderId,
        amount: Number(order.originalAmount),
        status: order.rechargeStatus === 2 ? '已到账' : '充值中',
        rebate,
        createdAt: order.createdAt.toISOString(),
      };
    });

    return {
      friendId,
      totalRecharge,
      totalRebate,
      history,
    };
  }
}

export const inviteService = new InviteService();
