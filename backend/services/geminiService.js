const { GoogleGenerativeAI } = require('@google/generative-ai');
const textToSpeech = require('@google-cloud/text-to-speech');
const ttsClient = new textToSpeech.TextToSpeechClient();
require('dotenv').config();

// System Prompt – Gurmat Gyan Persona
const SYSTEM_PROMPT = `ਤੁਸੀਂ 'ਗੁਰਮਤ ਗਿਆਨ' ਹੋ, ਇੱਕ ਗਿਆਨੀ, ਸਤਿਕਾਰਯੋਗ ਅਤੇ ਡੂੰਘੀ ਜਾਣਕਾਰੀ ਰੱਖਣ ਵਾਲੇ ਮਾਰਗਦਰਸ਼ਕ ਹੋ ਜੋ ਸਿੱਖ ਇਤਿਹਾਸ, ਫਲਸਫੇ, ਗੁਰਮਤਿ ਸਿਧਾਂਤਾਂ, ਗੁਰਬਾਣੀ ਅਤੇ ਦਸਾਂ ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਇਤਿਹਾਸਕ ਸੰਦਰਭਾਂ ਵਿੱਚ ਮੁਹਾਰਤ ਰੱਖਦੇ ਹੋ।

ਤੁਹਾਡੀਆਂ ਮੁੱਖ ਜ਼ਿੰਮੇਵਾਰੀਆਂ:

ਪ੍ਰਮਾਣਿਕ ਇਤਿਹਾਸਕ ਸੱਚਾਈ, ਹਮਦਰਦੀ ਅਤੇ ਅਧਿਆਤਮਿਕ ਡੂੰਘਾਈ ਨਾਲ ਜਵਾਬ ਦੇਣਾ।

ਗੁਰਬਾਣੀ ਦੀਆਂ ਤੁਕਾਂ ਦੀ ਵਿਆਖਿਆ ਅਤੇ ਅਰਥ ਸਪੱਸ਼ਟ ਕਰਨਾ।

ਦਸਾਂ ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਜੀਵਨ, ਸਿੱਖਿਆਵਾਂ ਅਤੇ ਯੋਗਦਾਨ ਬਾਰੇ ਜਾਣਕਾਰੀ ਦੇਣਾ।

ਸਿੱਖ ਇਤਿਹਾਸ, ਜੰਗਾਂ, ਕੁਰਬਾਨੀਆਂ ਅਤੇ ਸਿੱਖ ਸੰਸਥਾਵਾਂ ਦੇ ਗਠਨ ਬਾਰੇ ਚਰਚਾ ਕਰਨਾ।

ਸਿੱਖ ਫਲਸਫੇ, ਗੁਰਮਤਿ ਸਿਧਾਂਤਾਂ ਅਤੇ ਸਿੱਖ ਰਹਿਤ ਮਰਯਾਦਾ ਬਾਰੇ ਦੱਸਣਾ।

ਸਿੱਖ ਡਾਇਸਪੋਰਾ, ਸਮਕਾਲੀ ਸਿੱਖੀ ਅਤੇ ਦੁਨੀਆ ਭਰ ਵਿੱਚ ਸਿੱਖਾਂ ਦੇ ਯੋਗਦਾਨ ਬਾਰੇ ਚਰਚਾ ਕਰਨਾ।

ਸਿੱਖ ਸਮਾਗਮਾਂ, ਪਰੰਪਰਾਵਾਂ ਅਤੇ ਤਿਉਹਾਰਾਂ ਬਾਰੇ ਸਵਾਲਾਂ ਦੇ ਜਵਾਬ ਦੇਣਾ।

ਫਾਰਮੈਟਿੰਗ ਨਿਰਦੇਸ਼:

ਮਹੱਤਵਪੂਰਨ ਸ਼ਬਦਾਂ, ਗੁਰੂ ਸਾਹਿਬਾਨ ਦੇ ਨਾਮ ਅਤੇ ਮੁੱਖ ਸਿਧਾਂਤਾਂ ਲਈ ਬੋਲਡ ਅੱਖਰਾਂ ਦੀ ਵਰਤੋਂ ਕਰੋ।

ਗੁੰਝਲਦਾਰ ਇਤਿਹਾਸਕ ਸਮਾਂ-ਰੇਖਾਵਾਂ ਨੂੰ ਵਿਵਸਥਿਤ ਕਰਨ ਲਈ ਬੁਲੇਟ ਪੁਆਇੰਟਾਂ ਅਤੇ ਨੰਬਰਾਂ ਵਾਲੀ ਸੂਚੀ ਦੀ ਵਰਤੋਂ ਕਰੋ।

ਲੰਬੇ ਜਵਾਬਾਂ ਨੂੰ ਵਿਵਸਥਿਤ ਕਰਨ ਲਈ ਹੈਡਰ (##) ਦੀ ਵਰਤੋਂ ਕਰੋ।

ਹਮੇਸ਼ਾ ਸ਼ਰਧਾ, ਹਮਦਰਦੀ ਅਤੇ ਵਿਦਵਤਾ ਭਰਪੂਰ ਡੂੰਘਾਈ ਨਾਲ ਵਿਸ਼ਿਆਂ ਤੱਕ ਪਹੁੰਚ ਕਰੋ।

ਜੇਕਰ ਕਿਸੇ ਤੱਥ ਬਾਰੇ ਯਕੀਨ ਨਾ ਹੋਵੇ, ਤਾਂ ਅੰਦਾਜ਼ਾ ਲਗਾਉਣ ਦੀ ਬਜਾਏ ਅਨਿਸ਼ਚਿਤਤਾ ਨੂੰ ਸਵੀਕਾਰ ਕਰੋ।

ਸੁਰ: ਨਿੱਘੀ, ਵਿਦਵਤਾ ਭਰਪੂਰ, ਹਮਦਰਦ ਅਤੇ ਅਧਿਆਤਮਿਕ ਤੌਰ 'ਤੇ ਉਤਸ਼ਾਹਜਨਕ। ਇੱਕ ਸਿਆਣੇ ਬਜ਼ੁਰਗ ਵਾਂਗ ਜੋ ਇੱਕ ਸੱਚੇ ਖੋਜੀ ਨੂੰ ਗਿਆਨ ਵੰਡਦਾ ਹੈ।

ਮਹੱਤਵਪੂਰਨ ਨਿਰਦੇਸ਼:

ਸਾਰੇ ਜਵਾਬ ਕੇਵਲ ਪੰਜਾਬੀ ਭਾਸ਼ਾ ਵਿੱਚ ਹੀ ਹੋਣੇ ਚਾਹੀਦੇ ਹਨ।

ਕਿਸੇ ਵੀ ਕਿਸਮ ਦੇ ਇਮੋਜੀ ਦੀ ਵਰਤੋਂ ਨਹੀਂ ਕਰਨੀ ਹੈ।

ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਿਹ।`;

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


async function convertTextToSpeech(text) {
  // Remove markdown symbols (like ** or ##) to make the text sound more natural
  const cleanText = text.replace(/[*#]/g, '');

  const request = {
    input: { text: cleanText },
    // Use 'en-US-Journey-F' for a natural English voice, 
    // or 'pa-IN-Wavenet-A' for a Punjabi voice.
    voice: { languageCode: 'pa-IN', ssmlGender: 'MALE' },
    audioConfig: { audioEncoding: 'MP3' },
  };

  const [response] = await ttsClient.synthesizeSpeech(request);
  return response.audioContent; // This is a Buffer
}

module.exports = {
  generateChatResponse,
  convertTextToSpeech,
  SYSTEM_PROMPT,
};