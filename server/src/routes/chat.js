const express = require('express');
const { chatWithClaude } = require('../services/chatService');

const router = express.Router();

/**
 * POST /api/chat
 * Sends user message to Claude API with portfolio context.
 * Body: { message: string }
 * Returns: { success: boolean, message: string }
 */
router.post('/', async (req, res) => {
  try {
    const { message } = req.body;

    if (!message || typeof message !== 'string' || message.trim().length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a message.',
      });
    }

    if (message.length > 1000) {
      return res.status(400).json({
        success: false,
        message: 'Message is too long. Please keep it under 1000 characters.',
      });
    }

    const result = await chatWithClaude(message.trim());
    res.json(result);
  } catch (error) {
    console.error('Chat API error:', error);
    res.status(500).json({
      success: false,
      message: 'An unexpected error occurred. Please try again.',
    });
  }
});

module.exports = router;
