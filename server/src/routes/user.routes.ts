import Router from 'koa-router';
import { userController } from '../controllers/user.controller';
import { authMiddleware } from '../middlewares/auth.middleware';

const router = new Router({ prefix: '/api/user' });

router.post('/login', userController.login);
router.get('/info', authMiddleware, userController.getUserInfo);
router.put('/info', authMiddleware, userController.updateUserInfo);

export default router;
