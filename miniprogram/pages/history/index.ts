Page({
  data: {
    activeTab: 0,
    tabs: ['全部', '待支付', '已成功'],
    orderList: [] as any[],
    loading: false,
    page: 1,
    pageSize: 10,
    hasMore: true,
  },

  onLoad() {
    this.loadOrders();
  },

  onPullDownRefresh() {
    this.setData({ page: 1, orderList: [], hasMore: true });
    this.loadOrders().finally(() => {
      wx.stopPullDownRefresh();
    });
  },

  onReachBottom() {
    if (this.data.hasMore) {
      this.loadOrders(true);
    }
  },

  async loadOrders(loadMore = false) {
    if (this.data.loading) return;

    if (!loadMore) {
      this.setData({ loading: true, page: 1 });
    }

    try {
      const page = loadMore ? this.data.page + 1 : 1;
      let status: number | undefined;

      if (this.data.activeTab === 1) {
        status = 0;
      } else if (this.data.activeTab === 2) {
        status = 1;
      }

      const res = await wx.request({
        url: `${getApp<IAppOption>().globalData.baseUrl}/api/order/list`,
        method: 'GET',
        header: {
          Authorization: `Bearer ${wx.getStorageSync('token')}`,
        },
        data: {
          status,
          page,
          pageSize: this.data.pageSize,
        },
      });

      const result = res.data as any;
      if (result.code === 0) {
        const newList = loadMore
          ? [...this.data.orderList, ...result.data.list]
          : result.data.list;

        this.setData({
          orderList: newList,
          page,
          hasMore: result.data.list.length === this.data.pageSize,
        });
      }
    } catch (err) {
      console.error('加载订单失败', err);
    } finally {
      this.setData({ loading: false });
    }
  },

  onTabChange(e: any) {
    const index = parseInt(e.currentTarget.dataset.index);
    this.setData({ activeTab: index, orderList: [], page: 1, hasMore: true });
    this.loadOrders();
  },

  goToPay(orderId: string) {
    wx.navigateTo({
      url: `/pages/order-pay/index?orderId=${orderId}`,
    });
  },
});
