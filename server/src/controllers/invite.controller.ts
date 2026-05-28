import { Context } from 'koa';
import { inviteService } from '../services/invite.service';
import { success, error } from '../utils/response';

export class InviteController {
  async getInviteInfo(ctx: Context) {
    try {
      const userId = ctx.state.user.userId;
      const result = await inviteService.getInviteInfo(userId);
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }

  async getFriendRechargeHistory(ctx: Context) {
    try {
      const userId = ctx.state.user.userId;
      const { friendId } = ctx.params;

      const result = await inviteService.getFriendRechargeHistory(userId, parseInt(friendId));
      success(ctx, result);
    } catch (err: any) {
      error(ctx, err.message);
    }
  }
}

export const inviteController = new InviteController();
