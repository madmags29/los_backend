const express = require('express');
const inviteController = require('../controllers/inviteController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// All invite routes require authentication
router.use(authMiddleware);

// Create invite code (superadmin and admin only)
router.post('/', roleMiddleware(['superadmin', 'admin']), inviteController.createInviteCode);

// Get my invite codes
router.get('/my-codes', inviteController.getMyInviteCodes);

// Get users by invite code
router.get('/users/:inviteCodeId', inviteController.getUsersByInviteCode);

// Deactivate invite code
router.put('/:inviteCodeId/deactivate', inviteController.deactivateInviteCode);

module.exports = router;
