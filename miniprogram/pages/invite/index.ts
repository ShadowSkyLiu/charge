Page({
  data: {
    inviteInfo: null as any,
    loading: false,
  },

  onLoad() {
    this.loadInviteInfo();
  },

  onShow() {
    this.loadInviteInfo();
  },

  async loadInviteInfo() {
    try {
      const res = await wx.request({
        url: `${getApp<IAppOption>().globalData.baseUrl}/api/invite/info`,
        method: 'GET',
        header: {
          Authorization: `Bearer ${wx.getStorageSync('token')}`,
        },
      });

      const result = res.data as any;
      if (result.code === 0) {
        this.setData({ inviteInfo: result.data });
      }
    } catch (err) {
      console.error('加载邀请信息失败', err);
    }
  },

  onShareAppMessage() {
    const inviteCode = this.data.inviteInfo?.inviteCode || '';
    return {
      title: '话费等灯 - 话费充值省钱神器',
      path: `/pages/login/index?invite_code=${inviteCode}`,
      imageUrl: '/assets/images/share-cover.png',
    };
  },

  onShareTimeline() {
    const inviteCode = this.data.inviteInfo?.inviteCode || '';
    return {
      title: '话费等灯 - 话费充值省钱神器',
      query: `invite_code=${inviteCode}`,
    };
  },

  async copyInviteLink() {
    if (!this.data.inviteInfo) return;

    const inviteCode = this.data.inviteInfo.inviteCode;
    const inviteLink = `${getApp<IAppOption>().globalData.baseUrl}/pages/login/index?invite_code=${inviteCode}`;

    try {
      await wx.setClipboardData({
        data: inviteLink,
      });
      wx.showToast({
        title: '邀请链接已复制',
        icon: 'success',
      });
    } catch (err) {
      wx.showToast({
        title: '复制失败',
        icon: 'none',
      });
    }
  },

  goToInviteDetail() {
    wx.navigateTo({
      url: '/pages/invite-detail/index',
    });
  },
});
