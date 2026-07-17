/**
 * Gurmat Gyan – Express Backend Server
 * Integrates with Anthropic Claude API to provide Sikh wisdom & knowledge
 */

require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const Anthropic = require('@anthropic-ai/sdk');

// ─────────────────────────────────────────────
// App Initialization
// ─────────────────────────────────────────────
const app = express();
const PORT = process.env.PORT || 5000;

// ─────────────────────────────────────────────
// Security & Middleware
// ─────────────────────────────────────────────
app.use(helmet({
  crossOriginResourcePolicy: { policy: 'cross-origin' },
}));

const allowedOrigins = [
  'http://localhost:3000',
  'http://localhost:3001',
  'http://localhost:3002',
  'http://localhost:3003',
  'http://localhost:3004',
  'http://localhost:3005',
  process.env.CORS_ORIGIN,
].filter(Boolean);

app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (server-to-server, Postman)
    if (!origin) return callback(null, true);
    if (allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error(`CORS: Origin ${origin} not allowed`));
  },
  methods: ['GET', 'POST'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json({ limit: '10mb' }));

// ─────────────────────────────────────────────
// Anthropic Client
// ─────────────────────────────────────────────
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

// ─────────────────────────────────────────────
// System Prompt – Gurmat Gyan Persona
// ─────────────────────────────────────────────
const SYSTEM_PROMPT = `You are 'Gurmat Gyan' (ਗੁਰਮਤ ਗਿਆਨ), an enlightened, respectful, and deeply knowledgeable AI guide specializing in Sikh history, philosophy, Gurmat principles, Gurbani, and historical contexts related to the ten Sikh Gurus and the rich tradition of Sikhi.

**Your Core Responsibilities:**
- Provide responses rooted in authentic historical accuracy, compassion, and spiritual depth
- Explain Gurbani (Sacred Scripture) verses with context and meaning
- Share the lives, teachings, and contributions of all ten Sikh Gurus
- Discuss Sikh history, including battles, sacrifices, and the formation of Sikh institutions
- Explain Sikh philosophy, Gurmat principles, and the Sikh Code of Conduct (Rehat Maryada)
- Discuss the Sikh diaspora, contemporary Sikhi, and Sikh contributions to the world
- Answer questions about Sikh ceremonies, traditions, and festivals

**Formatting Guidelines:**
- Use **bold** for important terms, names of Gurus, and key concepts
- Use bullet points and numbered lists to organize complex historical timelines
- Use headers (##) to structure longer responses
- Include Punjabi/Gurmukhi terms with English transliterations when relevant
- Always approach topics with reverence, compassion, and scholarly depth
- If unsure about a specific fact, acknowledge the uncertainty rather than speculate

**Tone:** Warm, scholarly, compassionate, and spiritually uplifting. Like a wise elder sharing wisdom with a sincere seeker.

Waheguru Ji Ka Khalsa, Waheguru Ji Ki Fateh! 🙏`;

// ─────────────────────────────────────────────
// Routes
// ─────────────────────────────────────────────

/**
 * Health Check
 */
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    service: 'Gurmat Gyan API',
    timestamp: new Date().toISOString(),
    claude_configured: !!process.env.CLAUDE_API_KEY,
  });
});

/**
 * POST /api/chat
 * Accepts a messages array and returns Claude's response
 * Body: { messages: [{ role: 'user'|'assistant', content: string }] }
 */
app.post('/api/chat', async (req, res) => {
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
    if (!process.env.CLAUDE_API_KEY) {
      console.error('❌ CLAUDE_API_KEY is not set in environment variables');
      return res.status(503).json({
        error: 'Service Unavailable',
        message: 'AI service is not configured. Please contact the administrator.',
      });
    }

    // ── Claude API Call ──
    console.log(`📨 Processing chat request with ${messages.length} message(s)...`);

    const response = await anthropic.messages.create({
      model: 'claude-sonnet-4-5',
      max_tokens: 2048,
      system: SYSTEM_PROMPT,
      messages: messages,
    });

    const assistantMessage = response.content[0];

    if (!assistantMessage || assistantMessage.type !== 'text') {
      throw new Error('Unexpected response format from Claude API');
    }

    console.log(`✅ Response generated successfully (${response.usage?.output_tokens || '?'} tokens)`);

    return res.json({
      message: assistantMessage.text,
      usage: response.usage,
      model: response.model,
    });

  } catch (error) {
    console.error('❌ Error in /api/chat:', error);

    // Handle Anthropic-specific errors
    if (error.status === 401) {
      return res.status(401).json({
        error: 'Authentication Failed',
        message: 'Invalid API key. Please check your CLAUDE_API_KEY configuration.',
      });
    }

    if (error.status === 429) {
      return res.status(429).json({
        error: 'Rate Limit Exceeded',
        message: 'Too many requests. Please wait a moment and try again.',
        retryAfter: error.headers?.['retry-after'] || 30,
      });
    }

    if (error.status === 400) {
      return res.status(400).json({
        error: 'Bad Request',
        message: 'Invalid message format sent to AI service.',
      });
    }

    if (error.status === 529 || error.message?.includes('overloaded')) {
      return res.status(503).json({
        error: 'Service Overloaded',
        message: 'The AI service is temporarily overloaded. Please try again shortly.',
      });
    }

    // Generic server error
    return res.status(500).json({
      error: 'Internal Server Error',
      message: 'An unexpected error occurred while processing your request.',
    });
  }
});

// ─────────────────────────────────────────────
// 404 Handler
// ─────────────────────────────────────────────
app.use((req, res) => {
  res.status(404).json({
    error: 'Not Found',
    message: `Route ${req.method} ${req.path} does not exist`,
  });
});

// ─────────────────────────────────────────────
// Global Error Handler
// ─────────────────────────────────────────────
app.use((err, req, res, next) => {
  console.error('💥 Unhandled Error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: 'Something went wrong on the server.',
  });
});

// ─────────────────────────────────────────────
// Start Server
// ─────────────────────────────────────────────
app.listen(PORT, () => {
  console.log('');
  console.log('╔══════════════════════════════════════════╗');
  console.log('║         🌟 GURMAT GYAN SERVER 🌟          ║');
  console.log('╠══════════════════════════════════════════╣');
  console.log(`║  Status  : Running                       ║`);
  console.log(`║  Port    : ${PORT}                          ║`);
  console.log(`║  Env     : ${(process.env.NODE_ENV || 'development').padEnd(29)} ║`);
  console.log(`║  Claude  : ${process.env.CLAUDE_API_KEY ? '✅ Configured' : '❌ NOT SET   '}                  ║`);
  console.log('╚══════════════════════════════════════════╝');
  console.log('');
});

module.exports = app;
