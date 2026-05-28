import { get, post } from '../utils/request';

export interface Product {
  id: number;
  carrier: number;
  carrierName: string;
  originalAmount: number;
  discountAmount: number;
  saleAmount: number;
  title: string;
  description: string | null;
  rechargeSpeed: string;
  deliveryTime: string;
  stock: number;
  salesCount: number;
}

export interface Order {
  orderId: string;
  carrier: number;
  carrierName: string;
  phone: string;
  originalAmount: number;
  payAmount: number;
  pointsUsed: number;
  payStatus: number;
  payStatusName: string;
  rechargeStatus: number;
  rechargeStatusName: string;
  createdAt: string;
  successAt: string | null;
}

export interface CreateOrderParams {
  carrier: number;
  phone: string;
  productId: number;
  pointsUsed?: number;
}

export interface OrderResult {
  orderId: string;
  originalAmount: number;
  discountAmount: number;
  pointsDeduction: number;
  payAmount: number;
  expireTime: string;
}

export const productApi = {
  getList(carrier?: number) {
    return get<{ list: Product[] }>('/api/product/list', { carrier });
  },
};

export const orderApi = {
  createOrder(params: CreateOrderParams) {
    return post<OrderResult>('/api/order/create', params);
  },

  getList(params: { status?: number; rechargeStatus?: number; page?: number; pageSize?: number }) {
    return get<{ list: Order[]; pagination: any }>('/api/order/list', params);
  },

  getDetail(orderId: string) {
    return get<Order>(`/api/order/detail/${orderId}`);
  },

  initiatePayment(orderId: string) {
    return post<any>('/api/order/pay', { orderId });
  },
};
