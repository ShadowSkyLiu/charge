Page({
  data: {
    inviterInfo: null as string | null,
    loading: false,
  },

  onLoad(options: any) {
    if (options.invite_code) {
      this.setData({ inviterInfo: options.invite_code });
    }
  },

  async handleLogin() {
    if (this.data.loading) return;

    this.setData({ loading: true });

    try {
      const { code } = await wx.login();

      let userInfo: { nickname?: string; avatarUrl?: string } = {};
      try {
        const profile = await new Promise<any>((resolve, reject) => {
          wx.getUserProfile({
            desc: '用于完善用户资料',
            success: resolve,
            fail: reject,
          });
        });
        userInfo = {
          nickname: profile.userInfo.nickName,
          avatarUrl: profile.userInfo.avatarUrl,
        };
      } catch (err) {
        console.log('用户拒绝授权');
      }

      const res = await wx.request({
        url: `${getApp<IAppOption>().globalData.baseUrl}/api/user/login`,
        method: 'POST',
        data: {
          code,
          ...userInfo,
          inviteCode: this.data.inviterInfo,
        },
      });

      const result = res.data as any;

      if (result.code === 0) {
        const app = getApp<IAppOption>();
        app.setUserInfo(result.data.userInfo, result.data.token);

        wx.showToast({
          title: '登录成功',
          icon: 'success',
        });

        setTimeout(() => {
          wx.switchTab({
            url: '/pages/recharge/index',
          });
        }, 1500);
      } else {
        wx.showToast({
          title: result.message || '登录失败',
          icon: 'none',
        });
      }
    } catch (err: any) {
      wx.showToast({
        title: err.message || '登录失败',
        icon: 'none',
      });
    } finally {
      this.setData({ loading: false });
    }
  },
});
