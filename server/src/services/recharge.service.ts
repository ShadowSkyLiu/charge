import prisma from '../config/database';

export class RechargeService {
  async getProductList(carrier?: number) {
    const where: any = { status: 1 };

    if (carrier !== undefined) {
      where.carrier = carrier;
    }

    const products = await prisma.rechargeProduct.findMany({
      where,
      orderBy: [{ sortOrder: 'asc' }, { id: 'asc' }],
    });

    const carrierNames = { 1: '中国电信', 2: '中国联通', 3: '中国移动' };

    return products.map((product) => ({
      id: product.id,
      carrier: product.carrier,
      carrierName: carrierNames[product.carrier as keyof typeof carrierNames],
      originalAmount: Number(product.originalAmount),
      discountAmount: Number(product.discountAmount),
      saleAmount: Number(product.saleAmount),
      title: product.title,
      description: product.description,
      rechargeSpeed: product.rechargeSpeed,
      deliveryTime: product.deliveryTime,
      stock: product.stock,
      salesCount: product.salesCount,
    }));
  }
}

export const rechargeService = new RechargeService();
