import express from 'express';
import { processChatMessage } from '../utils/chatbotEngine.js';

const router = express.Router();

// @desc    Process chatbot message
// @route   POST /api/chatbot
// @access  Public (accessible on login/register pages as well)
router.post('/', async (req, res) => {
  try {
    const { message, currentPage } = req.body;

    if (!message) {
      return res.status(400).json({ success: false, message: 'Please provide a message' });
    }

    const reply = processChatMessage(message, currentPage);

    // Simulate typing latency for natural UX (e.g. 500ms)
    setTimeout(() => {
      res.json({
        success: true,
        reply,
      });
    }, 500);

  } catch (error) {
    console.error('Chatbot API error:', error.message);
    res.status(500).json({ success: false, message: 'Chatbot was unable to process this request' });
  }
});

export default router;
