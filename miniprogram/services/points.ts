import { get } from '../utils/request';

export interface PointsRecord {
  id: number;
  type: number;
  typeName: string;
  amount: number;
  balance: number;
  description: string | null;
  orderId: string | null;
  createdAt: string;
}

export const pointsApi = {
  getBalance() {
    return get<{ balance: number; deductionAmount: number }>('/api/points/balance');
  },

  getDetail(params: { type?: number; page?: number; pageSize?: number }) {
    return get<{ list: PointsRecord[]; pagination: any }>('/api/points/detail', params);
  },
};
