const express = require('express');
const router = express.Router();
const chatController = require('../controllers/chatController');

/**
 * Health Check
 */
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Gurmat Gyan API',
    timestamp: new Date().toISOString(),
    gemini_configured: !!process.env.GEMINI_API_KEY,
  });
});

/**
 * POST /api/chat
 */
router.post('/chat', chatController.handleChat);

module.exports = router;
