Page({
  data: {
    userInfo: null as any,
    pointsBalance: 0,
  },

  onLoad() {
    this.loadUserInfo();
  },

  onShow() {
    this.loadUserInfo();
  },

  async loadUserInfo() {
    try {
      const app = getApp<IAppOption>();
      const userInfo = app.globalData.userInfo;

      if (userInfo) {
        this.setData({ userInfo, pointsBalance: userInfo.totalPoints });
      }

      const res = await wx.request({
        url: `${app.globalData.baseUrl}/api/user/info`,
        method: 'GET',
        header: {
          Authorization: `Bearer ${wx.getStorageSync('token')}`,
        },
      });

      const result = res.data as any;
      if (result.code === 0) {
        this.setData({ userInfo: result.data, pointsBalance: result.data.totalPoints });
        app.globalData.userInfo = result.data;
      }
    } catch (err) {
      console.error('加载用户信息失败', err);
    }
  },

  goToHistory() {
    wx.switchTab({
      url: '/pages/history/index',
    });
  },

  goToInvite() {
    wx.switchTab({
      url: '/pages/invite/index',
    });
  },

  goToPoints() {
    wx.navigateTo({
      url: '/pages/points/index',
    });
  },

  handleLogout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: (res) => {
        if (res.confirm) {
          const app = getApp<IAppOption>();
          app.clearUserInfo();
          wx.reLaunch({
            url: '/pages/login/index',
          });
        }
      },
    });
  },
});
