const express = require('express');
const authMiddleware = require('../middleware/authMiddleware');
const logController = require('../controllers/logController');

const router = express.Router();

router.use(authMiddleware);

router.get('/', logController.getLogs);
router.post('/', logController.upsertLog);

module.exports = router;
