App<IAppOption>({
  globalData: {
    userInfo: null,
    token: '',
    baseUrl: 'http://localhost:3000'
  },
  onLaunch() {
    const token = wx.getStorageSync('token');
    const userInfo = wx.getStorageSync('userInfo');
    
    if (token && userInfo) {
      this.globalData.token = token;
      this.globalData.userInfo = userInfo;
    }
  },
  setUserInfo(userInfo: any, token: string) {
    this.globalData.userInfo = userInfo;
    this.globalData.token = token;
    wx.setStorageSync('token', token);
    wx.setStorageSync('userInfo', userInfo);
  },
  clearUserInfo() {
    this.globalData.userInfo = null;
    this.globalData.token = '';
    wx.removeStorageSync('token');
    wx.removeStorageSync('userInfo');
  }
})
