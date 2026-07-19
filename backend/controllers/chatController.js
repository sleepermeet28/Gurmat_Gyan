const geminiService = require('../services/geminiService');

/**
 * POST /api/chat
 * Accepts a messages array and returns Gemini's response
 */
async function handleChat(req, res) {
  try {
    const { messages } = req.body;

    // ── Validation ──
    if (!messages || !Array.isArray(messages) || messages.length === 0) {
      return res.status(400).json({
        error: 'Invalid request',
        message: 'messages array is required and cannot be empty',
      });
    }

    // Validate each message object
    const isValid = messages.every(
      (m) =>
        m &&
        typeof m === 'object' &&
        ['user', 'assistant'].includes(m.role) &&
        typeof m.content === 'string' &&
        m.content.trim().length > 0
    );

    if (!isValid) {
      return res.status(400).json({
        error: 'Invalid message format',
        message: 'Each message must have a role (user|assistant) and non-empty content string',
      });
    }

    // ── Check API Key ──
    if (!process.env.GEMINI_API_KEY) {
      console.error('❌ GEMINI_API_KEY is not set in environment variables');
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'AI service is not configured. Please contact the administrator.',
      });
    }

    // ── Gemini API Call ──
    const result = await geminiService.generateChatResponse(messages);

    let audioBase64 = null;
    try {
      const audioBuffer = await geminiService.convertTextToSpeech(result.text);
      audioBase64 = audioBuffer.toString('base64');
    } catch (ttsError) {
      console.error('❌ TTS Error (continuing without audio):', ttsError);
      // We don't throw here so the user at least gets the text response
    }

    console.log(`✅ Response and Audio generated successfully`);
    console.log(`✅ Response generated successfully (${result.usage?.output_tokens || '?'} tokens)`);

    return res.json({
      message: result.text,
      audio: audioBase64,
      usage: result.usage,
      model: result.model,
    });

  } catch (error) {
    console.error('❌ Error in handleChat:', error);

    if (error.message === 'GEMINI_API_KEY_MISSING') {
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'AI service is not configured. Please contact the administrator.',
      });
    }

    // Handle Gemini-specific errors
    if (error.status === 401 || error.message?.includes('API key not valid') || error.message?.includes('API_KEY_INVALID')) {
      return res.status(401).json({
        error: 'Authentication Failed',
        message: 'Invalid API key. Please check your GEMINI_API_KEY configuration.',
      });
    }

    if (error.status === 429 || error.message?.includes('Quota exceeded') || error.message?.includes('RESOURCE_EXHAUSTED')) {
      return res.status(429).json({
        error: 'Rate Limit Exceeded',
        message: 'Too many requests or quota exceeded. Please wait a moment and try again.',
      });
    }

    if (error.status === 400 || error.message?.includes('InvalidArgument') || error.message?.includes('INVALID_ARGUMENT')) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Invalid message format sent to AI service.',
      });
    }

    // Generic server error
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred while processing your request.',
    });
  }
}

module.exports = {
  handleChat,
};
