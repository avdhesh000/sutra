// Translation engines. Every engine runs in the visitor's browser, so the site owner pays for nothing.
// translate({ text, src, tgt, cfg, name }) -> { text, detected? }
const json = async (url, opt) => {
  const r = await fetch(url, opt);
  let d = null;
  try { d = await r.json(); } catch { /* not json */ }
  if (!r.ok) { const e = new Error(d?.error?.message || d?.message || (typeof d?.error === 'string' ? d.error : '') || `HTTP ${r.status}`); e.status = r.status; throw e; }
  return d;
};
const chunk = (text, max = 450) => {
  const parts = text.match(/[^.!?।\n]+[.!?।\n]*\s*/g) || [text];
  const out = []; let cur = '';
  for (const p of parts) { if ((cur + p).length > max && cur) { out.push(cur); cur = ''; } cur += p; }
  if (cur) out.push(cur);
  return out;
};
const prompt = (s, t, name) => `Translate the user's text ${s === 'auto' ? '' : 'from ' + name(s) + ' '}to ${name(t)}. Reply with the translation only: no quotes, notes or explanations.`;
const chat = ({ text, src, tgt, cfg, name }, base, model) =>
  json(base.replace(/\/$/, '') + '/chat/completions', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(cfg.key ? { Authorization: 'Bearer ' + cfg.key } : {}) },
    body: JSON.stringify({ model, temperature: 0, messages: [{ role: 'system', content: prompt(src, tgt, name) }, { role: 'user', content: text }] }),
  }).then((d) => ({ text: d.choices[0].message.content.trim() }));
const MS = { 'zh-CN': 'zh-Hans', 'mni-Mtei': 'mni' };

export const explain = (e) => {
  const st = e?.status, m = e?.message || 'Unknown error';
  if (st === 429 || (st >= 500 && st < 600)) return `The provider is busy or rate-limited right now. This is not your key. Wait a moment and try again. (${m})`;
  if (st === 400 || st === 401 || st === 403) return `The provider rejected the request. Check the key, its permissions and billing. (${m})`;
  if (e instanceof TypeError) return 'Could not reach the provider. Check your internet. Some providers also block calls from web pages.';
  return m;
};

export const ENGINES = {
  chrome: {
    name: 'On-device', tag: 'Free · private · offline · Chrome or Edge on desktop', free: true,
    async translate({ text, src, tgt }) {
      if (!('Translator' in self)) throw new Error('This browser has no built-in translator.');
      let from = src;
      if (src === 'auto') {
        if (!('LanguageDetector' in self)) throw new Error('This browser cannot auto-detect. Pick a source language.');
        from = (await (await LanguageDetector.create()).detect(text))[0]?.detectedLanguage || 'en';
      }
      const o = { sourceLanguage: from, targetLanguage: tgt };
      if ((await Translator.availability(o)) === 'unavailable') throw new Error(`On-device translation does not support ${from} → ${tgt}.`);
      const tr = await Translator.create(o);
      return { text: await tr.translate(text), detected: src === 'auto' ? from : undefined };
    },
  },
  mymemory: {
    name: 'MyMemory', tag: 'Free · any browser · small daily limit', free: true,
    async translate({ text, src, tgt }) {
      const pair = `${src === 'auto' ? 'Autodetect' : src}|${tgt}`;
      const outs = [];
      for (const c of chunk(text)) {
        const d = await json(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(c)}&langpair=${encodeURIComponent(pair)}`);
        if (+d.responseStatus !== 200) throw new Error(d.responseDetails || 'MyMemory error');
        outs.push(d.responseData.translatedText);
      }
      return { text: outs.join(' ') };
    },
  },
  google: {
    name: 'Google Translate', tag: 'Best quality · your Google Cloud key', req: ['key'],
    fields: [{ k: 'key', label: 'API key', secret: true, ph: 'AIza…' }],
    steps: [
      { t: 'Open Google Cloud and create (or pick) a project.', url: 'https://console.cloud.google.com/projectcreate' },
      { t: 'Enable the “Cloud Translation API”.', url: 'https://console.cloud.google.com/apis/library/translate.googleapis.com' },
      { t: 'Go to Credentials → Create credentials → API key.', url: 'https://console.cloud.google.com/apis/credentials' },
      { t: 'Recommended: restrict the key to “Cloud Translation API” (and “Cloud Text-to-Speech API” for cloud voices).' },
      { t: 'Paste the key above and press Test.' },
    ],
    async translate({ text, src, tgt, cfg }) {
      const d = await json(`https://translation.googleapis.com/language/translate/v2?key=${encodeURIComponent(cfg.key)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: text, target: tgt, format: 'text', ...(src !== 'auto' && { source: src }) }),
      });
      const t = d.data.translations[0];
      return { text: t.translatedText, detected: t.detectedSourceLanguage };
    },
  },
  microsoft: {
    name: 'Microsoft Translator', tag: 'Azure · free tier available', req: ['key'],
    fields: [{ k: 'key', label: 'Key 1', secret: true, ph: 'Azure key' }, { k: 'region', label: 'Region (leave empty for a Global resource)', ph: 'e.g. centralindia' }],
    steps: [
      { t: 'In the Azure portal, create a “Translator” resource.', url: 'https://portal.azure.com/#create/Microsoft.CognitiveServicesTextTranslation' },
      { t: 'Choose the Free F0 pricing tier for free monthly usage.' },
      { t: 'Open the resource → Keys and Endpoint. Copy KEY 1 and the Location/Region.' },
      { t: 'Paste both above and press Test. If the browser blocks the call, use another engine.' },
    ],
    async translate({ text, src, tgt, cfg }) {
      const q = new URLSearchParams({ 'api-version': '3.0', to: MS[tgt] || tgt });
      if (src !== 'auto') q.set('from', MS[src] || src);
      const h = { 'Content-Type': 'application/json', 'Ocp-Apim-Subscription-Key': cfg.key };
      if (cfg.region) h['Ocp-Apim-Subscription-Region'] = cfg.region;
      const d = await json(`https://api.cognitive.microsofttranslator.com/translate?${q}`, { method: 'POST', headers: h, body: JSON.stringify([{ Text: text }]) });
      return { text: d[0].translations[0].text, detected: d[0].detectedLanguage?.language };
    },
  },
  openai: {
    name: 'OpenAI', tag: 'ChatGPT models · your OpenAI key', req: ['key'],
    fields: [{ k: 'key', label: 'API key', secret: true, ph: 'sk-…' }, { k: 'model', label: 'Model (optional)', ph: 'gpt-4o-mini' }],
    steps: [
      { t: 'Open the OpenAI API keys page and create a secret key.', url: 'https://platform.openai.com/api-keys' },
      { t: 'Make sure your account has API credit.', url: 'https://platform.openai.com/settings/organization/billing/overview' },
      { t: 'Paste the key above and press Test.' },
    ],
    translate: (a) => chat(a, 'https://api.openai.com/v1', a.cfg.model || 'gpt-4o-mini'),
  },
  gemini: {
    name: 'Google Gemini', tag: 'AI Studio key · has a free tier', req: ['key'],
    fields: [{ k: 'key', label: 'API key', secret: true, ph: 'AIza…' }, { k: 'model', label: 'Model (optional)', ph: 'gemini-flash-latest' }],
    steps: [
      { t: 'Open Google AI Studio and press “Create API key”.', url: 'https://aistudio.google.com/apikey' },
      { t: 'Paste the key above and press Test.' },
    ],
    async translate({ text, src, tgt, cfg, name }) {
      let last;
      for (const model of [cfg.model || 'gemini-flash-latest', 'gemini-flash-lite-latest']) {
        for (let tries = 0; tries < 2; tries++) {
          try {
            const d = await json(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${encodeURIComponent(cfg.key)}`, {
              method: 'POST', headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ systemInstruction: { parts: [{ text: prompt(src, tgt, name) }] }, contents: [{ parts: [{ text }] }] }),
            });
            return { text: d.candidates[0].content.parts.map((p) => p.text).join('').trim() };
          } catch (e) {
            last = e;
            if (![429, 500, 502, 503, 504].includes(e.status)) throw e;
            await new Promise((r) => setTimeout(r, 800));
          }
        }
      }
      throw last;
    },
  },
  custom: {
    name: 'Custom (OpenAI-compatible)', tag: 'Groq, OpenRouter, Ollama, anything', req: ['baseUrl', 'model'],
    fields: [{ k: 'baseUrl', label: 'Base URL', ph: 'https://api.groq.com/openai/v1' }, { k: 'key', label: 'API key (if needed)', secret: true, ph: 'key' }, { k: 'model', label: 'Model name', ph: 'llama-3.3-70b-versatile' }],
    steps: [
      { t: 'Pick any provider that offers an OpenAI-compatible chat API (Groq, OpenRouter, Together, a local Ollama…).' },
      { t: 'Copy its base URL (it ends with /v1), your key, and a model name.' },
      { t: 'Paste them above and press Test.' },
    ],
    translate: (a) => chat(a, a.cfg.baseUrl, a.cfg.model),
  },
};

export async function translate(engine, args) {
  if (engine === 'auto') {
    try { return { ...(await ENGINES.chrome.translate(args)), engine: 'chrome' }; }
    catch { return { ...(await ENGINES.mymemory.translate(args)), engine: 'mymemory' }; }
  }
  return { ...(await ENGINES[engine].translate(args)), engine };
}
