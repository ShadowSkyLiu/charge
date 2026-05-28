interface IProduct {
  id: number;
  carrier: number;
  carrierName: string;
  originalAmount: number;
  discountAmount: number;
  saleAmount: number;
  title: string;
  description: string | null;
  rechargeSpeed: string;
  deliveryTime: string;
  stock: number;
  salesCount: number;
}

Page({
  data: {
    selectedCarrier: 1 as number,
    phone: '' as string,
    products: [] as IProduct[],
    selectedProduct: null as IProduct | null,
    userInfo: null as any,
    loading: false,
    showOrderConfirm: false,
    orderData: null as any,
    usePoints: true,
  },

  onLoad() {
    const app = getApp<IAppOption>();
    this.setData({ userInfo: app.globalData.userInfo });
    this.loadProducts();
  },

  onShow() {
    const app = getApp<IAppOption>();
    this.setData({ userInfo: app.globalData.userInfo });
  },

  async loadProducts() {
    try {
      const res = await wx.request({
        url: `${getApp<IAppOption>().globalData.baseUrl}/api/product/list`,
        method: 'GET',
        header: {
          Authorization: `Bearer ${wx.getStorageSync('token')}`,
        },
      });

      const result = res.data as any;
      if (result.code === 0) {
        this.setData({ products: result.data.list });
        const productsByCarrier = result.data.list.filter(
          (p: IProduct) => p.carrier === this.data.selectedCarrier
        );
        if (productsByCarrier.length > 0) {
          this.setData({ selectedProduct: productsByCarrier[0] });
        }
      }
    } catch (err) {
      console.error('加载商品失败', err);
    }
  },

  onCarrierChange(e: any) {
    const carrier = parseInt(e.currentTarget.dataset.carrier);
    this.setData({ selectedCarrier: carrier, selectedProduct: null });

    const productsByCarrier = this.data.products.filter(
      (p: IProduct) => p.carrier === carrier
    );
    if (productsByCarrier.length > 0) {
      this.setData({ selectedProduct: productsByCarrier[0] });
    }
  },

  onProductSelect(e: any) {
    const productId = parseInt(e.currentTarget.dataset.id);
    const product = this.data.products.find((p: IProduct) => p.id === productId);
    if (product) {
      this.setData({ selectedProduct: product });
    }
  },

  onPhoneInput(e: any) {
    this.setData({ phone: e.detail.value });
  },

  validatePhone(phone: string): boolean {
    const phoneReg = /^1[3-9]\d{9}$/;
    return phoneReg.test(phone);
  },

  async handleRecharge() {
    if (!this.data.phone) {
      wx.showToast({ title: '请输入手机号', icon: 'none' });
      return;
    }

    if (!this.validatePhone(this.data.phone)) {
      wx.showToast({ title: '手机号格式不正确', icon: 'none' });
      return;
    }

    if (!this.data.selectedProduct) {
      wx.showToast({ title: '请选择充值金额', icon: 'none' });
      return;
    }

    this.setData({ loading: true });

    try {
      const res = await wx.request({
        url: `${getApp<IAppOption>().globalData.baseUrl}/api/order/create`,
        method: 'POST',
        header: {
          Authorization: `Bearer ${wx.getStorageSync('token')}`,
          'Content-Type': 'application/json',
        },
        data: {
          carrier: this.data.selectedCarrier,
          phone: this.data.phone,
          productId: this.data.selectedProduct.id,
          pointsUsed: this.data.usePoints ? this.data.userInfo.totalPoints : 0,
        },
      });

      const result = res.data as any;
      if (result.code === 0) {
        this.setData({
          showOrderConfirm: true,
          orderData: result.data,
        });
      } else {
        wx.showToast({ title: result.message, icon: 'none' });
      }
    } catch (err: any) {
      wx.showToast({ title: err.message || '创建订单失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  onPointsToggle() {
    this.setData({ usePoints: !this.data.usePoints });
  },

  onConfirmPay() {
    this.handlePayment();
  },

  async handlePayment() {
    if (!this.data.orderData) return;

    this.setData({ loading: true });

    try {
      const payRes = await wx.request({
        url: `${getApp<IAppOption>().globalData.baseUrl}/api/order/pay`,
        method: 'POST',
        header: {
          Authorization: `Bearer ${wx.getStorageSync('token')}`,
          'Content-Type': 'application/json',
        },
        data: {
          orderId: this.data.orderData.orderId,
        },
      });

      const payResult = payRes.data as any;
      if (payResult.code === 0) {
        const paymentParams = payResult.data;

        await wx.requestPayment({
          timeStamp: paymentParams.timeStamp,
          nonceStr: paymentParams.nonceStr,
          package: paymentParams.package,
          signType: paymentParams.signType,
          paySign: paymentParams.paySign,
          success: () => {
            wx.showToast({ title: '支付成功', icon: 'success' });
            this.setData({ showOrderConfirm: false });
            setTimeout(() => {
              wx.switchTab({ url: '/pages/history/index' });
            }, 1500);
          },
          fail: (err) => {
            if (err.errMsg !== 'requestPayment:fail cancel') {
              wx.showToast({ title: '支付失败', icon: 'none' });
            }
          },
        });
      } else {
        wx.showToast({ title: payResult.message, icon: 'none' });
      }
    } catch (err: any) {
      wx.showToast({ title: err.message || '支付失败', icon: 'none' });
    } finally {
      this.setData({ loading: false });
    }
  },

  onCloseOrderConfirm() {
    this.setData({ showOrderConfirm: false });
  },
});
