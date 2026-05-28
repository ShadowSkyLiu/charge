export const wechatConfig = {
  appId: process.env.WECHAT_APPID || '',
  secret: process.env.WECHAT_SECRET || '',
  mchId: process.env.WECHAT_MCHID || '',
  mchKey: process.env.WECHAT_MCHKEY || '',
  notifyUrl: process.env.WECHAT_NOTIFY_URL || '',
};

export const jwtConfig = {
  secret: process.env.JWT_SECRET || 'default_secret_change_in_production',
  expiresIn: process.env.JWT_EXPIRES_IN || '7d',
};

export const rechargeConfig = {
  apiUrl: process.env.RECHARGE_API_URL || '',
  apiKey: process.env.RECHARGE_API_KEY || '',
};

export const pointsConfig = {
  inviteRegisterPoints: 50,
  inviteFirstRechargePoints: 100,
  rechargeRebateRate: 0.1,
  pointsToYuan: 0.01,
  maxDeductionRate: 0.1,
  pointsExpireMonths: 12,
};
