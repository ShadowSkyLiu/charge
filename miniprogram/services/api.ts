import { get, post, put } from '../utils/request';

export interface LoginParams {
  code: string;
  nickname?: string;
  avatarUrl?: string;
  inviteCode?: string;
}

export interface UserInfo {
  id: number;
  openid: string;
  nickname: string | null;
  avatarUrl: string | null;
  phone: string | null;
  totalPoints: number;
  inviterId: number | null;
}

export const userApi = {
  login(params: LoginParams) {
    return post<{ token: string; userInfo: UserInfo }>('/api/user/login', params);
  },

  getUserInfo() {
    return get<UserInfo>('/api/user/info');
  },

  updateUserInfo(data: Partial<UserInfo>) {
    return put<UserInfo>('/api/user/info', data);
  },
};
