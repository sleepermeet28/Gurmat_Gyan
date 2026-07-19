const { GoogleGenerativeAI } = require('@google/generative-ai');

// System Prompt – Gurmat Gyan Persona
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

/**
 * Generate response from Gemini API
 * @param {Array} messages - Array of message objects: [{ role: 'user'|'assistant', content: string }]
 * @returns {Promise<Object>} - Response object containing text and usage info
 */
async function generateChatResponse(messages) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY_MISSING');
  }

  const genAI = new GoogleGenerativeAI(apiKey);
  const modelName = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

  const model = genAI.getGenerativeModel({
    model: modelName,
    systemInstruction: SYSTEM_PROMPT,
    generationConfig: {
      maxOutputTokens: 2048,
    },
  });

  // Map messages to Gemini format
  const contents = messages.map((m) => ({
    role: m.role === 'assistant' ? 'model' : 'user',
    parts: [{ text: m.content }],
  }));

  console.log(`📨 Sending request to Gemini API (${modelName}) with ${contents.length} messages...`);

  const result = await model.generateContent({
    contents: contents,
  });

  const response = await result.response;
  const text = response.text();

  if (!text) {
    throw new Error('Empty response from Gemini API');
  }

  // Gemini API doesn't return usage in the same format as Claude, but we can extract metadata if available
  const usageMetadata = response.usageMetadata || {};

  return {
    text: text,
    model: modelName,
    usage: {
      input_tokens: usageMetadata.promptTokenCount || 0,
      output_tokens: usageMetadata.candidatesTokenCount || 0,
      total_tokens: usageMetadata.totalTokenCount || 0,
    },
  };
}

module.exports = {
  generateChatResponse,
  SYSTEM_PROMPT,
};
