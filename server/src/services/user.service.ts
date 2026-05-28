import prisma from '../config/database';
import { wechatConfig, pointsConfig } from '../config';
import axios from 'axios';
import { generateToken } from '../utils/jwt';
import { v4 as uuidv4 } from 'uuid';

export class UserService {
  async getOpenid(code: string): Promise<string> {
    const url = 'https://api.weixin.qq.com/sns/jscode2session';
    const response = await axios.get(url, {
      params: {
        appid: wechatConfig.appId,
        secret: wechatConfig.secret,
        js_code: code,
        grant_type: 'authorization_code',
      },
    });

    if (response.data.errcode) {
      throw new Error(`获取openid失败: ${response.data.errmsg}`);
    }

    return response.data.openid;
  }

  async login(code: string, nickname?: string, avatarUrl?: string, inviteCode?: string) {
    const openid = await this.getOpenid(code);

    let user = await prisma.user.findUnique({
      where: { openid },
    });

    if (!user) {
      let inviterId: bigint | null = null;
      
      if (inviteCode) {
        const inviter = await prisma.user.findFirst({
          where: { 
            id: BigInt(parseInt(inviteCode))
          },
        });
        if (inviter) {
          inviterId = inviter.id;
        }
      }

      user = await prisma.user.create({
        data: {
          openid,
          nickname: nickname || null,
          avatarUrl: avatarUrl || null,
          inviterId,
          totalPoints: 0,
        },
      });

      if (inviterId) {
        await this.addPoints(
          inviterId,
          pointsConfig.inviteRegisterPoints,
          1,
          'invite',
          user.id,
          '邀请好友注册奖励'
        );
      }
    } else {
      if (nickname || avatarUrl) {
        user = await prisma.user.update({
          where: { id: user.id },
          data: {
            nickname: nickname || user.nickname,
            avatarUrl: avatarUrl || user.avatarUrl,
          },
        });
      }
    }

    const token = generateToken({
      userId: Number(user.id),
      openid: user.openid,
    });

    return {
      token,
      userInfo: {
        id: user.id,
        openid: user.openid,
        nickname: user.nickname,
        avatarUrl: user.avatarUrl,
        phone: user.phone,
        totalPoints: user.totalPoints,
        inviterId: user.inviterId,
      },
    };
  }

  async getUserInfo(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    return {
      id: user.id,
      openid: user.openid,
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      phone: user.phone,
      totalPoints: user.totalPoints,
      inviterId: user.inviterId,
      createdAt: user.createdAt,
    };
  }

  async updateUserInfo(userId: number, data: { nickname?: string; avatarUrl?: string; phone?: string }) {
    const user = await prisma.user.update({
      where: { id: BigInt(userId) },
      data,
    });

    return {
      id: user.id,
      openid: user.openid,
      nickname: user.nickname,
      avatarUrl: user.avatarUrl,
      phone: user.phone,
      totalPoints: user.totalPoints,
    };
  }

  async addPoints(
    userId: bigint,
    amount: number,
    type: number,
    source: string,
    sourceId?: bigint,
    description?: string
  ) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    const newBalance = user.totalPoints + amount;

    await prisma.user.update({
      where: { id: userId },
      data: { totalPoints: newBalance },
    });

    const record = await prisma.pointsRecord.create({
      data: {
        userId,
        type,
        amount,
        balance: newBalance,
        source,
        sourceId: sourceId || null,
        description: description || null,
      },
    });

    return record;
  }

  generateInviteCode(userId: number): string {
    const timestamp = Date.now();
    const random = uuidv4().substring(0, 6).toUpperCase();
    return `${userId}_${timestamp}_${random}`;
  }
}

export const userService = new UserService();
