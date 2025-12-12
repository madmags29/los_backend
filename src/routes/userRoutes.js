const express = require('express');
const userController = require('../controllers/userController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

const router = express.Router();

// All user routes require authentication
router.use(authMiddleware);

// Get all users (superadmin only)
router.get('/', roleMiddleware(['superadmin']), userController.getAllUsers);

// Update user role (superadmin only)
router.put('/:userId/role', roleMiddleware(['superadmin']), userController.updateUserRole);

// Deactivate user (superadmin only)
router.put('/:userId/deactivate', roleMiddleware(['superadmin']), userController.deactivateUser);

// Reactivate user (superadmin only)
router.put('/:userId/reactivate', roleMiddleware(['superadmin']), userController.reactivateUser);

module.exports = router;
