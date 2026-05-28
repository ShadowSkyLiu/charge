export interface OrderInfo {
  id: number;
  orderId: string;
  userId: number;
  carrier: number;
  phone: string;
  originalAmount: number;
  discountRate: number;
  discountAmount: number;
  pointsUsed: number;
  pointsDeduction: number;
  payAmount: number;
  payStatus: number;
  rechargeStatus: number;
  createdAt: Date;
  paidAt: Date | null;
  successAt: Date | null;
  notifyTime: Date | null;
}

export interface OrderResponse {
  orderId: string;
  originalAmount: number;
  discountAmount: number;
  pointsDeduction: number;
  payAmount: number;
  expireTime: string;
}

export interface WechatPayParams {
  orderId: string;
  totalFee: number;
  openid: string;
}

export interface WechatPayResult {
  timeStamp: string;
  nonceStr: string;
  package: string;
  signType: string;
  paySign: string;
}
