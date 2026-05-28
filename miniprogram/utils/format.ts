export const format = {
  phone(phone: string): string {
    if (!phone) return '';
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  },

  amount(amount: number | string): string {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `¥${num.toFixed(2)}`;
  },

  date(date: string | Date): string {
    if (!date) return '';
    const d = typeof date === 'string' ? new Date(date) : date;
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    const hours = String(d.getHours()).padStart(2, '0');
    const minutes = String(d.getMinutes()).padStart(2, '0');
    const seconds = String(d.getSeconds()).padStart(2, '0');
    return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
  },

  time(timestamp: number): string {
    const d = new Date(timestamp);
    return this.date(d);
  },

  carrierName(carrier: number): string {
    const names: Record<number, string> = {
      1: '中国电信',
      2: '中国联通',
      3: '中国移动',
    };
    return names[carrier] || '未知运营商';
  },

  orderStatusName(status: number): string {
    const names: Record<number, string> = {
      0: '待支付',
      1: '已支付',
      2: '已退款',
    };
    return names[status] || '未知状态';
  },

  rechargeStatusName(status: number): string {
    const names: Record<number, string> = {
      0: '未充值',
      1: '充值中',
      2: '充值成功',
      3: '充值失败',
    };
    return names[status] || '未知状态';
  },
};
