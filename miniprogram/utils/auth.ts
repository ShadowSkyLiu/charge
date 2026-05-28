const TOKEN_KEY = 'token';
const USER_INFO_KEY = 'userInfo';

export const auth = {
  getToken(): string {
    return wx.getStorageSync(TOKEN_KEY);
  },

  setToken(token: string): void {
    wx.setStorageSync(TOKEN_KEY, token);
  },

  getUserInfo(): any {
    return wx.getStorageSync(USER_INFO_KEY);
  },

  setUserInfo(userInfo: any): void {
    wx.setStorageSync(USER_INFO_KEY, userInfo);
  },

  clear(): void {
    wx.removeStorageSync(TOKEN_KEY);
    wx.removeStorageSync(USER_INFO_KEY);
  },

  isLoggedIn(): boolean {
    return !!this.getToken();
  },

  async checkSession(): Promise<boolean> {
    return new Promise((resolve) => {
      wx.checkSession({
        success: () => resolve(true),
        fail: () => {
          this.clear();
          resolve(false);
        },
      });
    });
  },

  async login(): Promise<{ code: string }> {
    return new Promise((resolve, reject) => {
      wx.login({
        success: (res) => {
          if (res.code) {
            resolve({ code: res.code });
          } else {
            reject(new Error('获取code失败'));
          }
        },
        fail: reject,
      });
    });
  },

  async getUserProfile(): Promise<{ nickname: string; avatarUrl: string }> {
    return new Promise((resolve, reject) => {
      wx.getUserProfile({
        desc: '用于完善用户资料',
        success: (res) => {
          resolve({
            nickname: res.userInfo.nickName,
            avatarUrl: res.userInfo.avatarUrl,
          });
        },
        fail: reject,
      });
    });
  },
};
