export const CARRIERS = {
  1: { name: '中国电信', icon: '/assets/images/carrier/dianxin.png' },
  2: { name: '中国联通', icon: '/assets/images/carrier/liantong.png' },
  3: { name: '中国移动', icon: '/assets/images/carrier/yidong.png' },
};

export const ORDER_STATUS = {
  0: { name: '待支付', color: '#faad14' },
  1: { name: '已支付', color: '#52c41a' },
  2: { name: '已退款', color: '#f5222d' },
};

export const RECHARGE_STATUS = {
  0: { name: '未充值', color: '#999' },
  1: { name: '充值中', color: '#1890ff' },
  2: { name: '充值成功', color: '#52c41a' },
  3: { name: '充值失败', color: '#f5222d' },
};

export const POINTS_TYPE = {
  1: { name: '邀请获得', color: '#52c41a' },
  2: { name: '充值使用', color: '#f5222d' },
  3: { name: '充值返利', color: '#52c41a' },
  4: { name: '系统赠送', color: '#1890ff' },
  5: { name: '过期扣除', color: '#f5222d' },
};

export const POINTS_RULES = {
  INVITE_REGISTER: 50,
  INVITE_FIRST_RECHARGE: 100,
  POINTS_TO_YUAN: 0.01,
  MAX_DEDUCTION_RATE: 0.1,
};
