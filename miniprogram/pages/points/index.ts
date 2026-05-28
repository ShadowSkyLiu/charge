Page({
  data: {
    balance: 0,
    deductionAmount: 0,
    activeTab: 0,
    tabs: ['全部', '获得', '使用'],
    recordList: [] as any[],
    loading: false,
    page: 1,
    pageSize: 20,
    hasMore: true,
  },

  onLoad() {
    this.loadBalance();
    this.loadRecords();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, recordList: [], hasMore: true });
    Promise.all([this.loadBalance(), this.loadRecords()]).finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (this.data.hasMore) {
      this.loadRecords(true);
    }
  },

  async loadBalance() {
    try {
      const res = await wx.request({
        url: `${getApp<IAppOption>().globalData.baseUrl}/api/points/balance`,
        method: 'GET',
        header: {
          Authorization: `Bearer ${wx.getStorageSync('token')}`,
        },
      });

      const result = res.data as any;
      if (result.code === 0) {
        this.setData({
          balance: result.data.balance,
          deductionAmount: result.data.deductionAmount,
        });
      }
    } catch (err) {
      console.error('加载积分余额失败', err);
    }
  },

  async loadRecords(loadMore = false) {
    if (this.data.loading) return;

    if (!loadMore) {
      this.setData({ loading: true, page: 1 });
    }

    try {
      const page = loadMore ? this.data.page + 1 : 1;
      let type: number | undefined;

      if (this.data.activeTab === 1) {
        type = 1;
      } else if (this.data.activeTab === 2) {
        type = 2;
      }

      const res = await wx.request({
        url: `${getApp<IAppOption>().globalData.baseUrl}/api/points/detail`,
        method: 'GET',
        header: {
          Authorization: `Bearer ${wx.getStorageSync('token')}`,
        },
        data: {
          type,
          page,
          pageSize: this.data.pageSize,
        },
      });

      const result = res.data as any;
      if (result.code === 0) {
        const newList = loadMore
          ? [...this.data.recordList, ...result.data.list]
          : result.data.list;

        this.setData({
          recordList: newList,
          page,
          hasMore: result.data.list.length === this.data.pageSize,
        });
      }
    } catch (err) {
      console.error('加载积分记录失败', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  onTabChange(e: any) {
    const index = parseInt(e.currentTarget.dataset.index);
    this.setData({ activeTab: index, recordList: [], page: 1, hasMore: true });
    this.loadRecords();
  },
});
