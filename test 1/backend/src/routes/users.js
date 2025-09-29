const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const UserController = require('../controllers/userController');

router.post('/register', UserController.register);
router.post('/login', UserController.login);
router.get('/me', auth, UserController.getCurrentUser);
router.put('/me', auth, UserController.updateProfile);
router.get('/team', auth, UserController.getTeamMembers);
router.put('/status', auth, UserController.updateStatus);

module.exports = router;