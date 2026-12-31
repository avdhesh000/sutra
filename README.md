<p align="center"><img src="docs/banner.svg" alt="Sutra: Speak. Understood." width="100%"></p>

<p align="center">
  <a href="https://avdhesh000.github.io/sutra/"><img alt="Live demo" src="https://img.shields.io/badge/live-demo-ec3a40?style=for-the-badge"></a>
  <img alt="License: MIT" src="https://img.shields.io/badge/license-MIT-ececec?style=for-the-badge&labelColor=0b0b0c">
  <img alt="No backend" src="https://img.shields.io/badge/backend-none-ececec?style=for-the-badge&labelColor=0b0b0c">
  <img alt="Built with React, Vite and Tailwind" src="https://img.shields.io/badge/React%20%C2%B7%20Vite%20%C2%B7%20Tailwind-ececec?style=for-the-badge&labelColor=0b0b0c">
</p>

<p align="center"><b>A voice-first translator that runs entirely in your browser.</b><br>Tap the orb, speak, and hear the translation. 21 Indian languages included.</p>

<p align="center">
  <img src="docs/home.png" alt="Translate screen" width="45%">
  &nbsp;
  <img src="docs/conversation.png" alt="Face-to-face conversation" width="45%">
</p>

## ✨ What it does

| | |
|---|---|
| 🎙️ **Voice in, voice out** | Speak, pause, and it translates and reads aloud. |
| ✏️ **Edit in place** | Fix any word right on the home screen, then re-translate. |
| 🧑‍🤝‍🧑 **Face-to-face mode** | Split screen, one orb each, both hear the translation. |
| 🇮🇳 **Indian languages first** | 21 pinned in one searchable list, plus 100+ world languages. |
| 🔌 **Bring your own engine** | Free engines by default, or plug in your own key. |
| 📴 **Offline packs** | Download language pairs once (Chrome or Edge on PC). |
| 💾 **Backup and restore** | History, settings and usage in one file. |
| 📲 **Installable** | Works as an app on PC, Android and iPhone. |
| ⚡ **Engine switcher** | Change engine from the home screen and see each one's response time. |
| 📊 **Usage meter** | Track how much of the free MyMemory limit you have used today. |

## 🔄 How it works

```mermaid
flowchart TD
  A["🎙️ You speak or type"] --> B["Text"]
  B --> M{"Engine you chose"}
  M -->|Auto| C{"On-device pair available?"}
  C -->|yes| D["On-device<br/>free · private · offline"]
  C -->|no| E["MyMemory<br/>free web service · small daily limit"]
  M -->|your key| F["Google · Microsoft · OpenAI · Gemini · Custom"]
  D --> G["🔊 Translation, read aloud"]
  E --> G
  F --> G
```

## 🔐 Your key never leaves your browser

```mermaid
flowchart LR
  K["🔑 Your API key<br/>saved in your browser"] -->|direct call| P["Provider API"]
  S["Sutra website<br/>static files only"] -. never sees .-> K
```

There is **no server**. Sutra is plain static files. A key you paste is stored in your browser and sent only to the provider you picked.

## 🚀 Run it

```bash
git clone https://github.com/avdhesh000/sutra.git
cd sutra/client
npm install
npm run dev
```

Open <http://localhost:5173>. The microphone works on `localhost` and on any `https` page.

## 🌍 Deploy your own copy (free)

1. **Fork** this repo.
2. **Settings → Pages → Source: GitHub Actions.**
3. **Push** any change. Your site appears at `https://<you>.github.io/<repo>/`.

## 🔌 Engines

| Engine | Cost | Notes |
|---|---|---|
| On-device | Free | Private. Chrome or Edge on a computer. Works offline after a pack download. |
| MyMemory | Free | Free web service, works in any browser. About 5,000 characters a day, shown as a percentage in the app. |
| [Google Translate](https://console.cloud.google.com/apis/credentials) | Your key | Best all-round quality. |
| [Microsoft Translator](https://portal.azure.com/) | Your key | Has a free tier. |
| [OpenAI](https://platform.openai.com/api-keys) | Your key | AI models, natural phrasing. |
| [Gemini](https://aistudio.google.com/apikey) | Your key | Has a free tier. |
| Custom | Your key | Any OpenAI-compatible API (Groq, OpenRouter, Ollama…). |

## 🌐 Browser support

| Feature | Chrome / Edge (PC) | Chrome (Android) | Safari | Firefox |
|---|:-:|:-:|:-:|:-:|
| Voice input | ✅ | ✅ | ✅ | ❌ (type, or add an OpenAI key) |
| Read aloud | ✅ | ✅ | ✅ | ✅ |
| On-device translation | ✅ | ⚠️ supported devices only | ❌ | ❌ |
| Install as app | ✅ | ✅ | ✅ | ❌ |

## 🗺️ Roadmap

- [x] Voice-first translator with Indian languages
- [x] Bring-your-own-key engines, backup and restore
- [ ] Works fully offline (cache the app itself)
- [ ] Offline Sanskrit and other languages Chrome does not offer
- [ ] Swipeable settings

## 📄 License

[MIT](LICENSE) © 2026 Avdhesh. Use it, change it, share it, and keep the license notice.

Third-party services (Google, Microsoft, OpenAI, MyMemory) have their own terms. You use your own keys with them.

## 🙌 Credits

<table>
<tr>
<td align="center" width="50%">
<h3>🧑‍💻 Avdhesh</h3>
Idea · Design direction<br>Testing on real devices · Deployment
</td>
<td align="center" width="50%">
<h3>🤖 Claude (AI)</h3>
Coding assistant<br>Wrote and refined code from Avdhesh's instructions
</td>
</tr>
</table>

```mermaid
flowchart LR
  I["💡 Idea<br/>Avdhesh"] --> P["💬 Instructions<br/>Avdhesh"] --> C["⌨️ Code draft<br/>Claude (AI)"] --> T["🧪 Tests on PC and phone<br/>Avdhesh"] --> L["🚀 Live"]
  T -. "this looks wrong, fix it" .-> P
```

<p>
  <img alt="React" src="https://img.shields.io/badge/React-20232a?logo=react&logoColor=61dafb">
  <img alt="Vite" src="https://img.shields.io/badge/Vite-20232a?logo=vite&logoColor=ffd62e">
  <img alt="Tailwind CSS" src="https://img.shields.io/badge/Tailwind-20232a?logo=tailwindcss&logoColor=38bdf8">
  <img alt="Built with AI assistance" src="https://img.shields.io/badge/built%20with-AI%20assistance-ec3a40">
</p>

CodeAlpha internship · Task 1: Language Translation Tool · Fonts: Inter and Doto (SIL Open Font License)
