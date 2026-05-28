import { get } from '../utils/request';

export interface FriendInfo {
  id: number;
  nickname: string;
  avatarUrl: string | null;
  registeredAt: string;
  invitePoints: number;
  hasRecharged: boolean;
  rechargeAmount: number;
}

export interface InviteInfo {
  inviteCode: string;
  inviteCount: number;
  invitePoints: number;
  rechargePoints: number;
  totalPoints: number;
  friends: FriendInfo[];
}

export interface FriendRechargeHistory {
  friendId: number;
  totalRecharge: number;
  totalRebate: number;
  history: {
    orderId: string;
    amount: number;
    status: string;
    rebate: number;
    createdAt: string;
  }[];
}

export const inviteApi = {
  getInviteInfo() {
    return get<InviteInfo>('/api/invite/info');
  },

  getFriendRechargeHistory(friendId: number) {
    return get<FriendRechargeHistory>(`/api/invite/friend/${friendId}/history`);
  },
};
