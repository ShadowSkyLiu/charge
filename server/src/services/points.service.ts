import prisma from '../config/database';

export class PointsService {
  async getBalance(userId: number) {
    const user = await prisma.user.findUnique({
      where: { id: BigInt(userId) },
    });

    if (!user) {
      throw new Error('用户不存在');
    }

    return {
      balance: user.totalPoints,
      deductionAmount: user.totalPoints * 0.01,
    };
  }

  async getDetail(userId: number, params: { type?: number; page?: number; pageSize?: number }) {
    const { type, page = 1, pageSize = 20 } = params;

    const where: any = { userId: BigInt(userId) };

    if (type !== undefined && type !== 0) {
      where.type = type;
    }

    const [records, total] = await Promise.all([
      prisma.pointsRecord.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
      prisma.pointsRecord.count({ where }),
    ]);

    const typeNames: Record<number, string> = {
      1: '邀请获得',
      2: '充值使用',
      3: '充值返利',
      4: '系统赠送',
      5: '过期扣除',
    };

    const list = records.map((record) => ({
      id: record.id,
      type: record.type,
      typeName: typeNames[record.type] || '其他',
      amount: record.amount,
      balance: record.balance,
      description: record.description,
      orderId: record.orderId ? `ORD${record.orderId}` : null,
      createdAt: record.createdAt.toISOString(),
    }));

    return { list, pagination: { page, pageSize, total } };
  }
}

export const pointsService = new PointsService();
