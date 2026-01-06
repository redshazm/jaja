const { Router } = require('express');
const { authenticate } = require('../middleware/auth');
const { UserController } = require('../controllers/user.controller');

const router = Router();
const userController = new UserController();

router.get('/me', authenticate, userController.getMe);
router.patch('/me', authenticate, userController.updateMe);
router.get('/referrals', authenticate, userController.getReferrals);

module.exports = router;
