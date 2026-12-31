/**
 * Translation API Service
 *
 * All API calls go through the Express backend proxy.
 * The Google Translate API key is NEVER exposed to the frontend.
 */

import axios from 'axios';

// Use Vite env variable or fall back to proxy path (vite.config.js proxies /api to localhost:5000)
const API_BASE_URL =
  window.APP_CONFIG?.API_BASE_URL || import.meta.env.VITE_API_URL || '';

/**
 * Translate text from source language to target language.
 * @param {string} text - Text to translate
 * @param {string} sourceLang - Source language code (use 'auto' for auto-detect)
 * @param {string} targetLang - Target language code
 * @returns {Promise<{translatedText: string, detectedSourceLanguage: string}>}
 */
export const translateText = async (text, sourceLang, targetLang) => {
  const response = await axios.post(`${API_BASE_URL}/api/translate`, {
    text,
    sourceLang,
    targetLang,
  });
  return response.data;
};

/**
 * Fetch list of supported languages from the backend.
 * @returns {Promise<Array<{language: string, name: string}>>}
 */
export const fetchLanguages = async () => {
  const response = await axios.get(`${API_BASE_URL}/api/languages`);
  return response.data;
};

/**
 * Get spoken audio (base64 MP3) from the backend text-to-speech service.
 */
export const fetchSpeech = async (text, lang) => {
  const response = await axios.post(`${API_BASE_URL}/api/speak`, { text, lang });
  return response.data;
};
