export interface ApiResponse<T = any> {
  code: number;
  message: string;
  data?: T;
}

export interface PaginatedResponse<T> {
  list: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
  };
}

export interface PointsRecordResponse {
  id: number;
  type: number;
  typeName: string;
  amount: number;
  balance: number;
  description: string | null;
  orderId: string | null;
  createdAt: string;
}

export interface InviteInfoResponse {
  inviteCode: string;
  inviteCount: number;
  invitePoints: number;
  rechargePoints: number;
  totalPoints: number;
  friends: FriendInfo[];
}

export interface FriendInfo {
  id: number;
  nickname: string;
  avatarUrl: string | null;
  registeredAt: string;
  invitePoints: number;
  hasRecharged: boolean;
  rechargeAmount: number;
}
