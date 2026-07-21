require('dotenv').config();
const path = require('path'); // Added to resolve file path issues
const { GoogleGenerativeAI } = require('@google/generative-ai');
const textToSpeech = require('@google-cloud/text-to-speech');

delete process.env.GOOGLE_APPLICATION_CREDENTIALS;

// 2. Point directly to the JSON file using an absolute path string
const absoluteKeyPath = "E:/Projects/Gurmat AI/Gurmat_Gyan/backend/Credential_Google_Cloud_Key/gurmat-gyan-502709-b50bb6a86f7d.json";

// 3. Pass the path explicitly to the TextToSpeechClient constructor
const ttsClient = new textToSpeech.TextToSpeechClient({
  keyFilename: absoluteKeyPath
});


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
ਵਾਹਿਗੁਰੂ ਜੀ ਕਾ ਖਾਲਸਾ, ਵਾਹਿਗੁਰੂ ਜੀ ਕੀ ਫਤਿਹ।
ਪਾਬੰਦੀ: ਟੈਕਸਟ-ਟੂ-ਸਪੀਚ (TTS) API ਨਾਲ ਅਨੁਕੂਲਤਾ ਯਕੀਨੀ ਬਣਾਉਣ ਲਈ ਸਾਰੇ ਜਵਾਬਾਂ ਨੂੰ ਸਖ਼ਤੀ ਨਾਲ 4,000 ਅੱਖਰਾਂ (ਲਗਭਗ 5,000 ਬਾਈਟਸ) ਤੋਂ ਘੱਟ ਰੱਖੋ। ਲੰਬੇ ਸਪੱਸ਼ਟੀਕਰਨਾਂ ਲਈ, ਸੰਖੇਪ ਸਾਰ ਦਿਓ ਜਾਂ ਆਉਟਪੁੱਟ ਨੂੰ ਛੋਟੇ ਹਿੱਸਿਆਂ ਵਿੱਚ ਵੰਡੋ।`;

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

/**
 * Convert Text to Speech using Google TTS API
 * @param {string} text - Clean Punjabi text to convert
 * @returns {Promise<Buffer>} - Audio content buffer
 */
async function convertTextToSpeech(text) {
  // Remove markdown symbols (like ** or ##) to make the text sound more natural
  const cleanText = text
  .replace(/[*#]/g, '')
  .replace(/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}\u{1F1E6}-\u{1F1FF}\u{FE0F}\u{200D}]/gu, '')
  .replace(/\s{2,}/g, ' ')
  .trim();

  const request = {
    input: { text: cleanText },
    voice: { languageCode: 'pa-IN', ssmlGender: 'MALE' },
    audioConfig: { audioEncoding: 'MP3' },
  };

  const [response] = await ttsClient.synthesizeSpeech(request);
  return response.audioContent; // This is a Buffer
}

// SINGLE export block containing everything
module.exports = {
  generateChatResponse,
  convertTextToSpeech,
  SYSTEM_PROMPT,
};
