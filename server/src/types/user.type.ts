export interface UserInfo {
  id: number;
  openid: string;
  nickname: string | null;
  avatarUrl: string | null;
  phone: string | null;
  inviterId: number | null;
  totalPoints: number;
  status: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface LoginDto {
  code: string;
  nickname?: string;
  avatarUrl?: string;
  inviteCode?: string;
}

export interface CreateOrderDto {
  carrier: number;
  phone: string;
  productId: number;
  pointsUsed?: number;
}

export interface OrderListQuery {
  status?: number;
  rechargeStatus?: number;
  page?: number;
  pageSize?: number;
}

export interface PointsDetailQuery {
  type?: number;
  page?: number;
  pageSize?: number;
}
