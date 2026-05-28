import { Context } from 'koa';
import { userService } from '../services/user.service';
import { success, error } from '../utils/response';

export class UserController {
  async login(ctx: Context) {
    try {
      const { code, nickname, avatarUrl, inviteCode } = ctx.request.body as any;

      if (!code) {
        return error(ctx, 'code不能为空');
      }

      const result = await userService.login(code, nickname, avatarUrl, inviteCode);
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  async getUserInfo(ctx: Context) {
    try {
      const userId = ctx.state.user.userId;
      const userInfo = await userService.getUserInfo(userId);
      success(ctx, userInfo);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  async updateUserInfo(ctx: Context) {
    try {
      const userId = ctx.state.user.userId;
      const data = ctx.request.body as any;
      const userInfo = await userService.updateUserInfo(userId, data);
      success(ctx, userInfo);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }
}

export const userController = new UserController();
