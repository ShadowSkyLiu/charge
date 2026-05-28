import Router from 'koa-router';
import { inviteController } from '../controllers/invite.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = new Router({ prefix: '/api/invite' });

router.get('/info', authMiddleware, inviteController.getInviteInfo);
router.get('/friend/:friendId/history', authMiddleware, inviteController.getFriendRechargeHistory);

export default router;
