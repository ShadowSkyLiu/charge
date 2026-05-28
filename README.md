# 话费等灯微信小程序

基于微信小程序的话费充值平台，支持话费慢充、积分系统、邀请裂变等功能。

## 项目结构

```
├── miniprogram/          # 微信小程序前端
│   ├── pages/            # 页面目录
│   │   ├── login/       # 登录页面
│   │   ├── recharge/   # 充值页面
│   │   ├── invite/      # 邀请页面
│   │   ├── history/     # 历史充值页面
│   │   ├── user/        # 用户中心页面
│   │   └── points/      # 积分页面
│   ├── services/        # API服务层
│   ├── utils/           # 工具函数
│   └── app.json         # 小程序配置
│
└── server/              # 后端服务
    ├── src/
    │   ├── controllers/ # 控制器层
    │   ├── services/    # 服务层
    │   ├── routes/     # 路由定义
    │   ├── middlewares/ # 中间件
    │   ├── utils/       # 工具函数
    │   ├── config/      # 配置文件
    │   └── types/       # 类型定义
    ├── prisma/
    │   └── schema.prisma # 数据库模型
    └── package.json
```

## 技术栈

### 前端
- 微信小程序原生框架
- Vant Weapp UI组件库
- Promise化的请求封装

### 后端
- Node.js + TypeScript
- Koa2 Web框架
- Prisma ORM
- MySQL数据库
- Redis缓存
- JWT认证
- 微信支付集成

## 功能特性

- ✅ 微信一键登录
- ✅ 话费充值（支持电信、联通、移动）
- ✅ 积分抵扣系统
- ✅ 邀请裂变机制
- ✅ 历史订单查询
- ✅ 积分明细查询
- ✅ 微信支付集成

## 快速开始

### 1. 后端服务搭建

```bash
# 进入后端目录
cd server

# 安装依赖
npm install

# 复制环境变量配置
cp .env.example .env
# 编辑 .env 文件，配置数据库和微信参数

# 生成Prisma客户端
npx prisma generate

# 初始化数据库
npx prisma migrate dev

# 启动开发服务器
npm run dev
```

### 2. 小程序开发

```bash
# 进入小程序目录
cd miniprogram

# 安装依赖
npm install

# 使用微信开发者工具导入项目
# 设置项目路径为 miniprogram 目录
# AppID设置为您的微信小程序AppID
```

### 3. 配置说明

#### 后端配置 (.env)

```env
NODE_ENV=development
PORT=3000

# 数据库配置
DB_HOST=localhost
DB_PORT=3306
DB_NAME=huafei_recharge
DB_USER=root
DB_PASSWORD=your_password

# JWT配置
JWT_SECRET=your_jwt_secret_key_change_in_production
JWT_EXPIRES_IN=7d

# 微信配置
WECHAT_APPID=your_wechat_appid
WECHAT_SECRET=your_wechat_secret
WECHAT_MCHID=your_mchid
WECHAT_MCHKEY=your_mchkey
WECHAT_NOTIFY_URL=https://yourdomain.com/api/payment/notify
```

#### 前端配置 (app.ts)

```typescript
globalData: {
  baseUrl: 'http://localhost:3000'  // 修改为您的后端服务地址
}
```

## API接口

### 用户接口
- `POST /api/user/login` - 微信登录
- `GET /api/user/info` - 获取用户信息
- `PUT /api/user/info` - 更新用户信息

### 订单接口
- `POST /api/order/create` - 创建订单
- `GET /api/order/list` - 获取订单列表
- `GET /api/order/detail/:orderId` - 获取订单详情
- `POST /api/order/pay` - 发起支付

### 积分接口
- `GET /api/points/balance` - 获取积分余额
- `GET /api/points/detail` - 获取积分明细

### 邀请接口
- `GET /api/invite/info` - 获取邀请信息
- `GET /api/invite/friend/:friendId/history` - 获取好友充值历史

### 商品接口
- `GET /api/product/list` - 获取商品列表

## 数据库模型

- **User** - 用户表
- **Order** - 订单表
- **PointsRecord** - 积分记录表
- **Invite** - 邀请记录表
- **RechargeProduct** - 充值商品表

## 积分规则

| 积分来源 | 获得积分 | 说明 |
|----------|----------|------|
| 邀请好友注册 | +50 | 好友通过邀请链接注册成功 |
| 好友首充奖励 | +100 | 好友首次充值成功 |
| 充值使用抵扣 | -N | 1积分=¥0.01，最高抵扣应付金额10% |
| 好友充值返利 | +10% | 好友每次充值金额的10%作为返利 |

## 开发注意事项

1. **微信支付配置**：确保在微信商户平台正确配置支付目录
2. **接口权限**：在微信公众平台配置服务器域名
3. **HTTPS**：生产环境必须使用HTTPS协议
4. **数据库安全**：生产环境务必修改数据库密码
5. **日志记录**：建议开启详细的日志记录便于调试

## 部署建议

### 后端部署
- 使用PM2或Docker进行进程管理
- 配置Nginx反向代理
- 开启HTTPS
- 配置定时任务处理积分过期

### 前端部署
- 使用微信小程序云开发或自建服务器
- 配置合法域名
- 开启小程序后台数据分析

## License

MIT License
