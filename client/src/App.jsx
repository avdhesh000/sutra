import { useState, useEffect, useRef } from 'react';
import { DEFAULT_LANGUAGES as BASE } from './components/LanguageSelector';
import { ENGINES, translate, explain } from './engines';

const store = {
  get(k, d) { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch { /* ignore */ } },
};
const INDIAN = [['hi', 'Hindi'], ['bn', 'Bengali'], ['mr', 'Marathi'], ['ta', 'Tamil'], ['te', 'Telugu'], ['gu', 'Gujarati'], ['kn', 'Kannada'], ['ml', 'Malayalam'], ['pa', 'Punjabi'], ['ur', 'Urdu'], ['or', 'Odia'], ['as', 'Assamese'], ['ne', 'Nepali'], ['sa', 'Sanskrit'], ['sd', 'Sindhi'], ['gom', 'Konkani'], ['mai', 'Maithili'], ['doi', 'Dogri'], ['bho', 'Bhojpuri'], ['mni-Mtei', 'Meiteilon'], ['lus', 'Mizo']].map(([code, name]) => ({ code, name, in: true }));
const ICODES = new Set(INDIAN.map((l) => l.code));
const WORLD = BASE.filter((l) => l.code !== 'auto' && !ICODES.has(l.code)).sort((a, b) => a.name.localeCompare(b.name));
const languages = [...INDIAN, ...WORLD];
const nameOf = (c) => (c === 'auto' ? 'Detect' : languages.find((l) => l.code === c)?.name || c);
const LOCALE = { en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', bn: 'bn-IN', ta: 'ta-IN', te: 'te-IN', gu: 'gu-IN', kn: 'kn-IN', ml: 'ml-IN', pa: 'pa-IN', ur: 'ur-PK', es: 'es-ES', fr: 'fr-FR', de: 'de-DE', it: 'it-IT', pt: 'pt-BR', ru: 'ru-RU', as: 'as-IN', or: 'or-IN', ne: 'ne-NP', sa: 'sa-IN', ja: 'ja-JP', ko: 'ko-KR', ar: 'ar-SA', zh: 'zh-CN', 'zh-CN': 'zh-CN', tr: 'tr-TR', nl: 'nl-NL' };
const loc = (c) => LOCALE[c] || c;
const SR = typeof window !== 'undefined' ? window.SpeechRecognition || window.webkitSpeechRecognition : null;

const ICONS = {
  speaker: 'M15.536 8.464a5 5 0 010 7.072M18.364 5.636a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z',
  mic: 'M19 11a7 7 0 01-14 0m7 7v4m-4 0h8M12 1a3 3 0 00-3 3v7a3 3 0 006 0V4a3 3 0 00-3-3z',
  copy: 'M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z',
  check: 'M5 13l4 4L19 7', swap: 'M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4',
  sun: 'M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z',
  moon: 'M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z',
  x: 'M6 18L18 6M6 6l12 12', clock: 'M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z',
  sliders: 'M4 21v-7m0-4V3m8 18v-9m0-4V3m8 18v-5m0-4V3M1 14h6m2-6h6m2 8h6',
  users: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z',
  search: 'M21 21l-4.35-4.35M11 19a8 8 0 100-16 8 8 0 000 16z',
  lock: 'M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z',
  send: 'M12 19l9 2-9-18-9 18 9-2zm0 0v-8',
  code: 'M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4',
};
const Icon = ({ n, c = 'w-[22px] h-[22px]' }) => (
  <svg className={c} fill="none" stroke="currentColor" strokeWidth={1.9} viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d={ICONS[n]} /></svg>
);
const IconBtn = ({ n, title, onClick, disabled, on }) => (
  <button type="button" title={title} aria-label={title} onClick={onClick} disabled={disabled}
    className={`p-2 rounded-lg transition disabled:opacity-30 disabled:cursor-not-allowed hover-soft ${on ? 'text-accent' : 'text-muted hover:text-accent'}`}><Icon n={n} /></button>
);
const Logo = ({ size = 28 }) => (
  <svg width={size} height={size} viewBox="0 0 64 64" aria-hidden="true">
    {Array.from({ length: 12 }, (_, k) => <circle key={k} cx={32 + 21 * Math.cos((k * Math.PI) / 6)} cy={32 + 21 * Math.sin((k * Math.PI) / 6)} r="3.4" fill="currentColor" opacity={0.35 + (k % 6) * 0.08} />)}
    <circle cx="32" cy="32" r="8.5" fill="var(--accent)" />
  </svg>
);
const Orb = ({ live, onClick, label }) => (
  <div className="flex flex-col items-center gap-2">
    <button onClick={onClick} aria-label={label || 'Speak'} className={`orb ${live ? 'live' : ''}`}><Icon n="mic" c="w-9 h-9 text-white relative z-10" /></button>
    {label && <span className="text-sm text-muted">{label}</span>}
  </div>
);
const Toggle = ({ on, onChange }) => (
  <button role="switch" aria-checked={on} onClick={() => onChange(!on)} className={`shrink-0 w-12 h-7 rounded-full p-1 transition ${on ? 'bg-accent' : 'bg-surface2 border border-line'}`}>
    <span className={`block w-5 h-5 rounded-full bg-white shadow transition-transform ${on ? 'translate-x-5' : ''}`} />
  </button>
);
const Sheet = ({ title, onClose, children }) => (
  <div className="fixed inset-0 z-40 flex items-end md:items-center justify-center bg-black/55" onClick={onClose}>
    <div className="glass fade-in w-full max-w-lg max-h-[88dvh] overflow-y-auto custom-scrollbar rounded-t-3xl md:rounded-3xl border border-line p-5" onClick={(e) => e.stopPropagation()}>
      <div className="flex items-center justify-between mb-3"><h2 className="font-dot text-xl uppercase">{title}</h2><IconBtn n="x" title="Close" onClick={onClose} /></div>
      {children}
    </div>
  </div>
);
const Reveal = ({ text }) => text.split(' ').map((w, i) => <span key={i}><span className="word" style={{ animationDelay: Math.min(i * 40, 1200) + 'ms' }}>{w}</span>{' '}</span>);

// ---- hooks ----
const useProgress = (active, estRef) => {
  const [pct, setPct] = useState(0), [show, setShow] = useState(false);
  useEffect(() => {
    if (active) {
      setShow(true); setPct(0);
      const t0 = performance.now(), est = Math.max(estRef.current, 300);
      const id = setInterval(() => setPct(Math.min(90, Math.floor(((performance.now() - t0) / est) * 90))), 50);
      return () => clearInterval(id);
    }
    if (show) { setPct(100); const id = setTimeout(() => setShow(false), 450); return () => clearTimeout(id); }
  }, [active]); // eslint-disable-line react-hooks/exhaustive-deps
  return [show, pct];
};
const usePageLoad = () => {
  const [fonts, setFonts] = useState(false), [loaded, setLoaded] = useState(document.readyState === 'complete'), [show, setShow] = useState(true);
  useEffect(() => {
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setFonts(true));
    if (document.readyState !== 'complete') { const f = () => setLoaded(true); window.addEventListener('load', f); return () => window.removeEventListener('load', f); }
  }, []);
  const pct = 34 + (fonts ? 33 : 0) + (loaded ? 33 : 0);
  useEffect(() => { if (pct === 100) { const id = setTimeout(() => setShow(false), 500); return () => clearTimeout(id); } }, [pct]);
  return [show, pct];
};
// Orb glow follows your real voice volume (optional; uses a second mic stream).
const useLevel = (on) => useEffect(() => {
  if (!on) return;
  let stream, ctx, raf, dead = false;
  (async () => {
    try {
      stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (dead) return stream.getTracks().forEach((t) => t.stop());
      ctx = new AudioContext();
      const an = ctx.createAnalyser(); an.fftSize = 256;
      ctx.createMediaStreamSource(stream).connect(an);
      const buf = new Uint8Array(an.frequencyBinCount);
      const tick = () => { an.getByteFrequencyData(buf); document.documentElement.style.setProperty('--lvl', Math.min(1, (buf.reduce((a, b) => a + b, 0) / buf.length / 128) * 1.8).toFixed(2)); raf = requestAnimationFrame(tick); };
      tick();
    } catch { /* glow is optional */ }
  })();
  return () => { dead = true; cancelAnimationFrame(raf); stream?.getTracks().forEach((t) => t.stop()); ctx?.close(); document.documentElement.style.setProperty('--lvl', 0); };
}, [on]);

// ---- Language picker sheet: one searchable list, Indian languages pinned first ----
const LangSheet = ({ title, value, allowAuto, recent, onPick, onClose }) => {
  const [q, setQ] = useState('');
  const list = [...(allowAuto ? [{ code: 'auto', name: 'Detect language' }] : []), ...languages].filter((l) => l.name.toLowerCase().includes(q.toLowerCase()));
  const Row = ({ l }) => (
    <button onClick={() => onPick(l.code)} className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-left hover-soft ${l.code === value ? 'text-accent font-semibold' : ''}`}>
      <span>{l.name}{l.in && <span className="ml-2 text-xs text-muted border border-line rounded px-1">IN</span>}</span>{l.code === value && <Icon n="check" c="w-5 h-5" />}
    </button>
  );
  return (
    <Sheet title={title} onClose={onClose}>
      <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface2 px-3 mb-3">
        <Icon n="search" c="w-5 h-5 text-muted" />
        <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search languages" className="w-full bg-transparent py-3 focus:outline-none" />
      </div>
      {!q && recent.length > 0 && <div className="flex flex-wrap gap-2 mb-3">{recent.map((c) => <button key={c} onClick={() => onPick(c)} className="px-3 py-1.5 rounded-full border border-line text-sm hover-soft">{nameOf(c)}</button>)}</div>}
      <div className="space-y-0.5">{list.map((l) => <Row key={l.code} l={l} />)}{list.length === 0 && <p className="text-muted px-3">No match.</p>}</div>
    </Sheet>
  );
};

const GITHUB = 'https://github.com/avdhesh000';
const PRO = ['google', 'microsoft', 'openai', 'gemini', 'custom'];
const SHORT = { google: 'Google', microsoft: 'Microsoft', openai: 'OpenAI', gemini: 'Gemini', custom: 'Custom' };
const Card = ({ t, children }) => <div className="rounded-2xl border border-line p-3 space-y-2"><div className="font-dot text-sm uppercase tracking-wider text-muted">{t}</div>{children}</div>;
const Trust = () => (
  <div className="space-y-2">
    {[['lock', 'Your key stays in this browser'], ['send', 'Sent only to the provider you pick'], ['code', 'Open source: read the code']].map(([n, t]) => (
      <div key={n} className="flex items-center gap-3 rounded-2xl border border-line px-3 py-3"><span className="p-2 rounded-xl bg-accent-soft text-accent"><Icon n={n} /></span><span className="text-[15px]">{t}</span>{n === 'code' && <a href={GITHUB} target="_blank" rel="noreferrer" className="ml-auto text-accent">↗</a>}</div>))}
  </div>
);
const DASH = { google: 'https://console.cloud.google.com/apis/api/translate.googleapis.com/metrics', microsoft: 'https://portal.azure.com/', openai: 'https://platform.openai.com/usage', gemini: 'https://aistudio.google.com/usage' };
const MM_LIMIT = 5000;
const testEngine = async (id, cfg) => {
  try { const r = await ENGINES[id].translate({ text: 'Hello, how are you?', src: 'en', tgt: 'hi', cfg, name: nameOf }); return { ok: true, text: r.text }; }
  catch (e) { return { ok: false, text: explain(e) }; }
};
// ---- Interactive engine setup: tick the steps, paste the key, test it, save ----
const EngineSetup = ({ id, cfg, onSave, onClear }) => {
  const E = ENGINES[id];
  const [vals, setVals] = useState(cfg || {});
  const [done, setDone] = useState({});
  const [show, setShow] = useState(false);
  const [test, setTest] = useState(null);
  const ok = E.req.every((k) => vals[k]?.trim());
  const runTest = async () => { setTest({ s: 'busy' }); const r = await testEngine(id, vals); setTest({ s: r.ok ? 'ok' : 'err', t: r.text }); };
  return (
    <div className="space-y-3">
      <div className="text-sm text-muted">{E.tag}</div>
      {E.fields.map((f) => (
        <label key={f.k} className="block">
          <span className="text-sm text-muted">{f.label}</span>
          <div className="flex gap-2 mt-1">
            <input type={f.secret && !show ? 'password' : 'text'} value={vals[f.k] || ''} placeholder={f.ph} onChange={(e) => { setVals({ ...vals, [f.k]: e.target.value }); setTest(null); }} autoComplete="off" spellCheck="false"
              className="flex-1 min-w-0 px-3 py-2.5 rounded-xl bg-surface2 border border-line focus:outline-none focus:ring-2 focus:ring-[var(--accent)]" />
            {f.secret && <button type="button" onClick={() => setShow(!show)} className="px-3 rounded-xl border border-line text-sm text-muted">{show ? 'Hide' : 'Show'}</button>}
          </div>
        </label>
      ))}
      <details className="rounded-xl border border-line px-3 py-2">
        <summary className="cursor-pointer text-[15px] text-accent">How to get this key</summary>
        <ol className="mt-2 space-y-1">
          {E.steps.map((st, i) => (
            <li key={i} onClick={() => setDone({ ...done, [i]: !done[i] })} className="flex items-start gap-3 p-1.5 rounded-lg hover-soft cursor-pointer">
              <span className={`mt-0.5 shrink-0 w-5 h-5 rounded-full border flex items-center justify-center text-xs ${done[i] ? 'bg-accent text-white border-transparent' : 'border-line text-muted'}`}>{done[i] ? '✓' : i + 1}</span>
              <span className={`text-[15px] ${done[i] ? 'line-through text-muted' : ''}`}>{st.t}{st.url && <> <a href={st.url} target="_blank" rel="noreferrer" onClick={(e) => e.stopPropagation()} className="text-accent whitespace-nowrap">Open ↗</a></>}</span>
            </li>
          ))}
        </ol>
      </details>
      <p className="text-xs text-muted">Stored in this browser only and sent straight to {E.name}. <a href={GITHUB} target="_blank" rel="noreferrer" className="text-accent">Open source ↗</a></p>
      {test && <div className={`rounded-xl px-3 py-2 text-sm ${test.s === 'ok' ? 'bg-green-500/15' : test.s === 'err' ? 'bg-red-500/15' : 'bg-surface2'}`}>{test.s === 'busy' ? 'Testing…' : test.s === 'ok' ? '✓ Works! “Hello, how are you?” → ' + test.t : '✗ ' + test.t}</div>}
      <div className="flex gap-2 justify-end">
        {cfg && <button onClick={onClear} className="px-4 py-2 rounded-full text-muted hover:text-red-500">Remove key</button>}
        <button onClick={runTest} disabled={!ok} className="px-5 py-2 rounded-full border border-line disabled:opacity-40">Test</button>
        <button onClick={() => onSave(vals, test?.s === 'ok')} disabled={!ok} className="px-6 py-2 rounded-full bg-ink font-semibold disabled:opacity-40">Save &amp; use</button>
      </div>
    </div>
  );
};

// First time an engine is used: a quick guided test of the key.
const VerifySheet = ({ id, cfg, onOk, onClose, onFree }) => {
  const [t, setT] = useState(null);
  const go = async () => { setT({ s: 'busy' }); const r = await testEngine(id, cfg); setT({ s: r.ok ? 'ok' : 'err', t: r.text }); if (r.ok) setTimeout(onOk, 1000); };
  const steps = [['Press “Run test”', !!t], ['We translate a sample sentence with your key', t && t.s !== 'busy'], ['You are ready to translate', t?.s === 'ok']];
  return (
    <Sheet title="Quick test" onClose={onClose}>
      <p className="mb-3">First time using <b>{ENGINES[id].name}</b>. Let’s check that your key works before you start.</p>
      <ol className="space-y-2 mb-3">{steps.map(([x, d], i) => <li key={i} className="flex items-center gap-3"><span className={`w-6 h-6 rounded-full border flex items-center justify-center text-xs ${d ? 'bg-accent text-white border-transparent' : 'border-line text-muted'}`}>{d ? '✓' : i + 1}</span><span className={d ? 'text-muted' : ''}>{x}</span></li>)}</ol>
      {t && <div className={`rounded-xl px-3 py-2 text-sm mb-3 ${t.s === 'ok' ? 'bg-green-500/15' : t.s === 'err' ? 'bg-red-500/15' : 'bg-surface2'}`}>{t.s === 'busy' ? 'Testing…' : t.s === 'ok' ? '✓ Works! “Hello, how are you?” → ' + t.t : '✗ ' + t.t}</div>}
      <div className="flex gap-2 justify-end"><button onClick={onFree} className="px-4 py-2 rounded-full text-muted hover:text-accent">Use free engine</button><button onClick={go} disabled={t?.s === 'busy'} className="px-6 py-2 rounded-full bg-ink font-semibold disabled:opacity-50">{t?.s === 'err' ? 'Try again' : 'Run test'}</button></div>
    </Sheet>
  );
};

export default function App() {
  const [input, setInput] = useState('');
  const [output, setOutput] = useState('');
  const [doneText, setDoneText] = useState('');
  const [src, setSrc] = useState('auto');
  const [tgt, setTgt] = useState('hi');
  const [detected, setDetected] = useState('');
  const [used, setUsed] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState('');
  const [listening, setListening] = useState(false);
  const [cmdOn, setCmdOn] = useState(false);
  const [mode, setMode] = useState('translate');
  const [convo, setConvo] = useState([]);
  const [live, setLive] = useState('');
  const [liveWho, setLiveWho] = useState('A');
  const [sheet, setSheet] = useState(null); // 'from' | 'to' | 'history' | 'settings'
  const [setup, setSetup] = useState(null);
  const [proTab, setProTab] = useState('google');
  const [menu, setMenu] = useState(false);
  const [ack, setAck] = useState(() => store.get('sutra.ack', false));
  const [stats, setStats] = useState(() => store.get('sutra.stats', {}));
  const [packs, setPacks] = useState(() => store.get('sutra.packs', []));
  const [dl, setDl] = useState(null);
  const [pk, setPk] = useState({ s: 'en', t: 'es' });
  const [advTab, setAdvTab] = useState('engines');
  const [withKeys, setWithKeys] = useState(false);
  const [note, setNote] = useState('');
  const [detCode, setDetCode] = useState('');
  const [installEvt, setInstallEvt] = useState(null);
  const [ver, setVer] = useState(() => store.get('sutra.verified', {}));
  const [engine, setEngine] = useState(() => store.get('sutra.engine', 'auto'));
  const [cfgs, setCfgs] = useState(() => store.get('sutra.cfg', {}));
  const [recent, setRecent] = useState(() => store.get('sutra.recent', []));
  const [settings, setSettings] = useState(() => ({ autoRead: true, silence: 3, speed: 1, glow: window.innerWidth >= 768, ...store.get('settings', {}) }));
  const [dark, setDark] = useState(() => store.get('theme', 'dark') === 'dark');
  const [history, setHistory] = useState(() => store.get('history', []));
  const recRef = useRef(null), cmdRef = useRef(null), audioRef = useRef(null), taRef = useRef(null);
  const timer = useRef(null), stopRef = useRef(true), durRef = useRef(1200);
  const pos = useRef({ x: window.innerWidth / 2, y: window.innerHeight / 2 });
  const sRef = useRef(settings), engRef = useRef(engine), cfgRef = useRef(cfgs), verRef = useRef(ver);
  sRef.current = settings; engRef.current = engine; cfgRef.current = cfgs; verRef.current = ver;
  const [showT, pctT] = useProgress(loading, durRef);
  const [pageShow, pagePct] = usePageLoad();
  useLevel(listening && settings.glow);

  useEffect(() => { document.documentElement.classList.toggle('dark', dark); store.set('theme', dark ? 'dark' : 'light'); }, [dark]);
  useEffect(() => { store.set('settings', settings); }, [settings]);
  useEffect(() => { const el = taRef.current; if (el) { el.style.height = 'auto'; el.style.height = el.scrollHeight + 'px'; } }, [input, mode]);
  useEffect(() => { const h = (e) => { e.preventDefault(); setInstallEvt(e); }; window.addEventListener('beforeinstallprompt', h); return () => window.removeEventListener('beforeinstallprompt', h); }, []);
  useEffect(() => { if (!error) return; const id = setTimeout(() => setError(''), 7000); return () => clearTimeout(id); }, [error]);
  useEffect(() => {
    const move = (e) => { pos.current = { x: e.clientX, y: e.clientY }; const b = document.querySelector('[data-badge]'); if (b) b.style.transform = `translate(${e.clientX + 18}px, ${e.clientY + 18}px)`; };
    window.addEventListener('pointermove', move); window.addEventListener('pointerdown', move);
    return () => { window.removeEventListener('pointermove', move); window.removeEventListener('pointerdown', move); };
  }, []);

  const fail = (m) => setError(m);
  const gate = () => { const id = engRef.current, E = ENGINES[id]; if (E && !E.free && verRef.current[id] !== JSON.stringify(cfgRef.current[id] || {})) { setSheet('verify'); return true; } return false; };
  const markVerified = (id, v) => { const n = { ...verRef.current, [id]: JSON.stringify(v) }; verRef.current = n; setVer(n); store.set('sutra.verified', n); };
  const copy = async (text, key) => { try { await navigator.clipboard.writeText(text); setCopied(key); setTimeout(() => setCopied(''), 1800); } catch { fail('Could not copy. Select the text and copy it manually.'); } };

  // ---- Speak (text to speech): device voice first, Google cloud voice if you added a Google key ----
  const speak = async (text, code) => {
    if (!text) return;
    audioRef.current?.pause();
    const synth = window.speechSynthesis;
    const lang = loc(code === 'auto' ? 'en' : code), base = lang.split('-')[0].toLowerCase();
    const norm = (v) => v.lang.replace('_', '-');
    const vs = synth ? synth.getVoices().filter((v) => norm(v).toLowerCase().startsWith(base)) : [];
    const good = (v) => /natural|google/i.test(v.name);
    const voice = vs.find((v) => norm(v) === lang && good(v)) || vs.find(good) || vs.find((v) => norm(v) === lang) || vs[0];
    if (voice) {
      synth.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice.lang; u.voice = voice; u.rate = sRef.current.speed * 0.95;
      return synth.speak(u);
    }
    const g = cfgRef.current.google?.key;
    if (!g) return fail(`No ${nameOf(code)} voice on this device. Install one in your system settings, or add a Google key in Settings for cloud voices.`);
    try {
      const r = await fetch(`https://texttospeech.googleapis.com/v1/text:synthesize?key=${encodeURIComponent(g)}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ input: { text: text.slice(0, 4000) }, voice: { languageCode: { ar: 'ar-XA', zh: 'cmn-CN', 'zh-CN': 'cmn-CN' }[code] || lang }, audioConfig: { audioEncoding: 'MP3' } }),
      });
      const d = await r.json();
      if (!r.ok) throw new Error(d.error?.message || 'Voice request failed');
      audioRef.current = new Audio('data:audio/mp3;base64,' + d.audioContent);
      audioRef.current.playbackRate = sRef.current.speed;
      await audioRef.current.play();
    } catch (e) { fail('Cloud voice: ' + e.message + ' (enable “Cloud Text-to-Speech API” for your key)'); }
  };

  // ---- Translate ----
  const run = async (text, s, t) => {
    const t0 = performance.now();
    const r = await translate(engRef.current, { text, src: s, tgt: t, cfg: cfgRef.current[engRef.current] || {}, name: nameOf });
    const ms = Math.round(performance.now() - t0);
    durRef.current = 0.6 * durRef.current + 0.4 * ms;
    setStats((st) => { const d = new Date().toDateString(), e = st[r.engine] || { n: 0, chars: 0, ms: 0 }; const n = { ...st, [r.engine]: { n: e.n + 1, chars: e.chars + text.length, ms: e.ms + ms, last: ms, day: d, dayChars: (e.day === d ? e.dayChars : 0) + text.length } }; store.set('sutra.stats', n); return n; });
    return r;
  };
  const doTranslate = async (text = input, s = src, t = tgt) => {
    if (!text.trim()) return fail('Nothing to translate yet. Tap the orb or type.');
    if (gate()) return;
    if (s !== 'auto' && s === t) return fail('Pick two different languages.');
    setLoading(true); setOutput(''); setDetected(''); setDoneText(text);
    try {
      const r = await run(text, s, t);
      setOutput(r.text); setUsed(r.engine);
      if (r.detected) { setDetected(nameOf(r.detected)); setDetCode(r.detected); }
      setHistory((h) => { const n = [{ input: text, output: r.text, src: s, tgt: t }, ...h.filter((x) => x.input !== text || x.tgt !== t)].slice(0, 30); store.set('history', n); return n; });
      if (sRef.current.autoRead) speak(r.text, t);
    } catch (e) { fail(`${ENGINES[engRef.current]?.name || 'Auto'}: ${explain(e)}`); }
    finally { setLoading(false); }
  };
  const pickLang = (side, code) => {
    const s = side === 'from' ? code : src, t = side === 'to' ? code : tgt;
    setSrc(s); setTgt(t); setSheet(null);
    setRecent((r) => { const n = [code, ...r.filter((c) => c !== code && c !== 'auto')].slice(0, 5); store.set('sutra.recent', n); return n; });
    if (mode === 'translate' && input.trim()) doTranslate(input, s, t);
  };
  const swap = () => {
    if (mode === 'convo') { setSrc(tgt); setTgt(src); return; }
    const from = src === 'auto' ? detCode : src;
    if (!from) return;
    const text = output;
    setSrc(tgt); setTgt(from); setDetCode('');
    if (text) { setInput(text); doTranslate(text, tgt, from); } else setOutput('');
  };
  const clearAll = () => { setInput(''); setOutput(''); setDoneText(''); setDetected(''); setConvo([]); setLive(''); };
  const toggleMode = () => { if (listening) return; if (mode === 'translate') { if (src === 'auto') setSrc(tgt === 'en' ? 'hi' : 'en'); setMode('convo'); } else setMode('translate'); };

  // ---- Speech to text: keeps listening through pauses, translates after N seconds of silence or on the next tap ----
  const finish = () => { clearTimeout(timer.current); stopRef.current = true; try { recRef.current?.stop(); } catch { /* already stopped */ } };
  // No browser speech recognition (e.g. Firefox)? Record the voice and transcribe it with the user's OpenAI key.
  const transcribe = async (blob, lang) => {
    const ext = blob.type.includes('mp4') ? 'm4a' : blob.type.includes('ogg') ? 'ogg' : 'webm';
    const f = new FormData(); f.append('file', blob, 'speech.' + ext); f.append('model', 'whisper-1');
    const l = (lang || '').split('-')[0]; if (l.length === 2) f.append('language', l);
    const r = await fetch('https://api.openai.com/v1/audio/transcriptions', { method: 'POST', headers: { Authorization: 'Bearer ' + cfgRef.current.openai.key }, body: f });
    const d = await r.json();
    if (!r.ok) { const e = new Error(d.error?.message || 'Transcription failed'); e.status = r.status; throw e; }
    return d.text;
  };
  const recordOnce = async (lang, onDone) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream), chunks = [];
      mr.ondataavailable = (e) => chunks.push(e.data);
      mr.onstop = async () => {
        clearTimeout(timer.current); stream.getTracks().forEach((t) => t.stop()); setListening(false);
        try { onDone(await transcribe(new Blob(chunks, { type: mr.mimeType }), lang)); } catch (e) { fail('Transcription: ' + explain(e)); }
      };
      recRef.current = mr; mr.start(); setListening(true);
      timer.current = setTimeout(() => mr.state === 'recording' && mr.stop(), 60000);
    } catch { fail('Microphone is blocked or unavailable.'); }
  };
  const listenOnce = (lang, onText, onDone) => {
    if (!SR) return cfgRef.current.openai?.key ? recordOnce(lang, onDone) : fail('This browser cannot listen. Type your text, or add an OpenAI key under Settings → Connect an engine to enable voice input.');
    const r = new SR();
    recRef.current = r; stopRef.current = false;
    let text = '', base = '';
    const arm = () => { clearTimeout(timer.current); timer.current = setTimeout(finish, sRef.current.silence * 1000); };
    r.lang = lang; r.continuous = true; r.interimResults = true;
    if (sRef.current.offlineMic) { try { r.processLocally = true; } catch { /* unsupported */ } }
    r.onresult = (e) => { let t = ''; for (let i = 0; i < e.results.length; i++) t += e.results[i][0].transcript; text = base + t; onText(text); arm(); };
    r.onend = () => { if (!stopRef.current) { base = text ? text + ' ' : ''; try { r.start(); } catch { /* running */ } return; } setListening(false); onDone(text); };
    r.onerror = (e) => {
      if (e.error === 'no-speech' || e.error === 'aborted') return;
      stopRef.current = true; clearTimeout(timer.current); setListening(false);
      fail(e.error === 'not-allowed' ? 'Microphone is blocked. Allow it in the address bar (needs https or localhost).' : e.error === 'language-not-supported' ? 'Listening is not available for this language here. With offline voice on, install its voice pack in Advanced → Offline.' : 'Voice input stopped: ' + e.error);
    };
    setError(''); setListening(true); arm(); r.start();
  };
  const dictate = () => {
    if (listening) return finish();
    if (gate()) return;
    setInput(''); setOutput(''); setDetected('');
    const s = src, t = tgt;
    listenOnce(s === 'auto' ? navigator.language || 'en-IN' : loc(s), setInput, (text) => { if (text.trim()) doTranslate(text, s, t); });
  };
  const converse = (who) => {
    if (listening) return finish();
    if (gate()) return;
    const from = who === 'A' ? src : tgt, to = who === 'A' ? tgt : src;
    setLiveWho(who);
    listenOnce(loc(from), setLive, async (text) => {
      setLive('');
      if (!text.trim()) return;
      setLoading(true);
      try { const r = await run(text, from, to); setConvo((c) => [...c, { who, original: text, translated: r.text }]); speak(r.text, to); }
      catch (e) { fail(explain(e)); } finally { setLoading(false); }
    });
  };
  const voiceLangs = () => {
    if (cmdOn) return cmdRef.current?.stop();
    if (!SR) return fail('Voice input needs Chrome, Edge or Safari.');
    const r = new SR();
    cmdRef.current = r; r.lang = 'en-IN';
    r.onresult = (e) => {
      const said = e.results[0][0].transcript.toLowerCase();
      const f = languages.map((l) => ({ l, i: said.search(new RegExp('\\b' + l.name.toLowerCase() + '\\b')) })).filter((x) => x.i >= 0).sort((a, b) => a.i - b.i);
      if (!f.length) return fail(`No language heard in “${said}”. Try “Hindi to Marathi”.`);
      const s = f.length > 1 ? f[0].l.code : src, t = f.length > 1 ? f[1].l.code : f[0].l.code;
      setSrc(s); setTgt(t);
      if (mode === 'translate' && input.trim()) doTranslate(input, s, t);
    };
    r.onend = () => setCmdOn(false); r.onerror = () => setCmdOn(false);
    setCmdOn(true); r.start();
  };

  const downloadPack = async (a, b) => {
    if (!('Translator' in self)) return fail('Offline packs need Chrome or Edge on a computer.');
    const key = a + '>' + b, o = { sourceLanguage: a, targetLanguage: b };
    try {
      if ((await Translator.availability(o)) === 'unavailable') return fail(`${nameOf(a)} → ${nameOf(b)} is not offered for offline use by this browser.`);
      setDl({ key, pct: 0 });
      await Translator.create({ ...o, monitor(m) { m.addEventListener('downloadprogress', (e) => setDl({ key, pct: Math.round(e.loaded <= 1 ? e.loaded * 100 : (e.loaded / (e.total || 1)) * 100) })); } });
      const n = [...new Set([...packs, key])]; setPacks(n); store.set('sutra.packs', n);
    } catch (e) { fail('Download failed: ' + (e.message || e.name)); }
    setDl(null);
  };
  const installVoice = async () => {
    try { if (!SR?.install) throw new Error('unsupported'); await SR.install({ langs: [loc(src === 'auto' ? navigator.language : src)], processLocally: true }); setNote('Voice pack requested ✓'); }
    catch { fail('This browser cannot install offline voice input. Typing and device voices still work offline.'); }
  };
  const exportData = () => {
    const data = { app: 'sutra', v: 1, history, settings, engine, recent, stats, packs, ...(withKeys ? { cfgs } : {}) };
    const url = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a'); a.href = url; a.download = `sutra-backup-${new Date().toISOString().slice(0, 10)}.json`; a.click(); URL.revokeObjectURL(url);
  };
  const importData = async (file) => {
    try {
      const d = JSON.parse(await file.text());
      if (d.app !== 'sutra') throw new Error('this is not a Sutra backup');
      if (d.history) { setHistory(d.history); store.set('history', d.history); }
      if (d.settings) setSettings((x) => ({ ...x, ...d.settings }));
      if (d.recent) { setRecent(d.recent); store.set('sutra.recent', d.recent); }
      if (d.stats) { setStats(d.stats); store.set('sutra.stats', d.stats); }
      if (d.packs) { setPacks(d.packs); store.set('sutra.packs', d.packs); }
      if (d.cfgs) { setCfgs(d.cfgs); store.set('sutra.cfg', d.cfgs); cfgRef.current = d.cfgs; }
      if (d.engine && (d.engine === 'auto' || ENGINES[d.engine]?.free || d.cfgs?.[d.engine])) useEngine(d.engine);
      setNote('Restored ✓');
    } catch (e) { fail('Could not restore: ' + e.message); }
  };
  const saveCfg = (id, v) => { const n = { ...cfgs, [id]: v }; if (!v) delete n[id]; setCfgs(n); store.set('sutra.cfg', n); };
  const useEngine = (id) => { setEngine(id); setUsed(''); store.set('sutra.engine', id); };
  const ready = (id) => id === 'auto' || ENGINES[id].free || ENGINES[id].req.every((k) => cfgs[id]?.[k]);
  const dirty = input.trim() && input !== doneText && !loading;
  const avg = (id) => (stats[id] ? Math.round(stats[id].ms / stats[id].n) : 0);
  const mmUsed = stats.mymemory?.day === new Date().toDateString() ? stats.mymemory.dayChars : 0;
  const mmPct = Math.min(100, Math.round((mmUsed / MM_LIMIT) * 100));
  const lastMs = (id) => (stats[id]?.last ? ' · ' + stats[id].last + ' ms' : '');
  const chipText = engine === 'auto' ? 'Auto · ' + (used ? ENGINES[used].name + lastMs(used) : 'free') : ENGINES[engine].name + (ENGINES[engine].free ? '' : ' · your key') + lastMs(engine);
  const hasVoice = !!window.speechSynthesis && window.speechSynthesis.getVoices().some((v) => v.lang.toLowerCase().startsWith(loc(tgt).split('-')[0].toLowerCase()));
  const label = 'font-dot text-sm uppercase tracking-wider text-muted';
  const pill = 'px-3 py-1.5 rounded-full hover-soft font-medium';

  const half = (who, flip) => {
    const mine = who === 'A' ? src : tgt;
    return (
      <div className={`flex-1 min-h-0 flex flex-col ${flip ? 'rotate-180' : ''}`}>
        <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar px-5 py-2 flex flex-col-reverse gap-3">
          {live && liveWho === who && <div className="self-end text-right text-2xl text-muted">{live}…</div>}
          {[...convo].reverse().slice(0, 8).map((m, i) => (
            <div key={convo.length - i} className={`fade-in max-w-[88%] text-2xl md:text-3xl leading-snug ${m.who === who ? 'self-end text-right' : 'self-start'}`}>{m.who === who ? m.original : m.translated}</div>
          ))}
          {convo.length === 0 && !live && <p className="font-dot text-xl text-muted opacity-70 self-center my-auto">Tap your orb and talk.</p>}
        </div>
        <div className="shrink-0 pb-2"><Orb live={listening && liveWho === who} onClick={() => converse(who)} label={nameOf(mine)} /></div>
      </div>
    );
  };

  return (
    <div className="h-[100dvh] flex flex-col text-main overflow-hidden">
      <header className="h-14 shrink-0 flex items-center justify-between px-2 md:px-5">
        <div className="flex items-center gap-1">
          <IconBtn n="clock" title="History" onClick={() => setSheet('history')} />
          <Logo /><h1 className="font-dot text-2xl uppercase tracking-wide ml-1">Sutra</h1>
        </div>
        <div className="flex items-center">
          <IconBtn n="users" title={mode === 'convo' ? 'Back to translate' : 'Face-to-face conversation'} onClick={toggleMode} on={mode === 'convo'} />
          <IconBtn n="sliders" title="Settings" onClick={() => { setSetup(null); setSheet('settings'); }} />
          <IconBtn n={dark ? 'sun' : 'moon'} title="Theme" onClick={() => setDark(!dark)} />
        </div>
      </header>

      <div className="shrink-0 flex justify-center px-3">
        <div className="flex items-center gap-1 rounded-full border border-line glass px-2 py-1">
          <button onClick={() => setSheet('from')} className={pill}>{nameOf(src)}</button>
          <button onClick={swap} disabled={src === 'auto' && !detCode} aria-label="Swap languages" className="p-2 rounded-full text-muted hover:text-accent disabled:opacity-30"><Icon n="swap" c="w-5 h-5" /></button>
          <button onClick={() => setSheet('to')} className={pill}>{nameOf(tgt)}</button>
          <span className="w-px h-5 bg-[var(--line)] mx-1" />
          <button onClick={voiceLangs} aria-label='Say "Hindi to Marathi"' title='Say "Hindi to Marathi"' className={`p-2 rounded-full ${cmdOn ? 'bg-accent text-white animate-pulse' : 'text-muted hover:text-accent'}`}><Icon n="mic" c="w-5 h-5" /></button>
        </div>
      </div>

      <div className="shrink-0 flex justify-center pt-1.5 relative z-30">
        <button onClick={() => setMenu(!menu)} title="Switch translation engine" className="flex items-center gap-1.5 text-xs text-muted hover:text-accent"><span className="w-1.5 h-1.5 rounded-full bg-accent" />{chipText} ▾</button>
        {menu && (<>
          <div className="fixed inset-0" onClick={() => setMenu(false)} />
          <div className="glass fade-in absolute top-full mt-1 w-64 rounded-2xl border border-line p-1 shadow-xl">
            {[['auto', 'Auto', 'On-device, then MyMemory'], ['chrome', 'On-device', 'Free · private'], ['mymemory', 'MyMemory', `Free · ${mmPct}% of today’s limit`], ...PRO.filter((id) => cfgs[id]).map((id) => [id, ENGINES[id].name, 'Your key'])].map(([id, n, d]) => (
              <button key={id} onClick={() => { useEngine(id); setMenu(false); }} className="w-full flex items-center justify-between px-3 py-2 rounded-xl text-left hover-soft">
                <span><span className="block text-[15px]">{n}</span><span className="block text-xs text-muted">{d}{avg(id) ? ' · ' + avg(id) + ' ms' : ''}</span></span>{engine === id && <span className="text-accent">●</span>}
              </button>
            ))}
            <button onClick={() => { setMenu(false); setSheet('pro'); }} className="w-full px-3 py-2 rounded-xl text-left text-[15px] text-accent hover-soft">+ Connect an engine</button>
          </div>
        </>)}
      </div>

      {mode === 'translate' ? (
        <main className="flex-1 min-h-0 w-full max-w-3xl mx-auto flex flex-col px-5 pt-4">
          <div className="flex-1 min-h-0 overflow-y-auto custom-scrollbar pb-3">
            <div className={label}>{src === 'auto' ? (detected ? 'Detected · ' + detected : 'Detect language') : nameOf(src)}</div>
            <textarea ref={taRef} rows={1} value={input} onChange={(e) => setInput(e.target.value)} placeholder="Tap the orb and speak, or type here"
              onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey) && input.trim()) { e.preventDefault(); doTranslate(); } }}
              className="w-full bg-transparent resize-none focus:outline-none text-2xl md:text-3xl leading-snug mt-1 text-muted focus:text-main" />
            <div className="flex items-center gap-1 h-10">
              <IconBtn n="speaker" title="Listen" onClick={() => speak(input, src)} disabled={!input} />
              <IconBtn n={copied === 'in' ? 'check' : 'copy'} title="Copy" onClick={() => copy(input, 'in')} disabled={!input} />
              <IconBtn n="x" title="Clear" onClick={clearAll} disabled={!input && !output} />
              {dirty && <button onClick={() => doTranslate()} className="ml-2 px-3 py-1 rounded-full bg-accent text-white text-sm fade-in">Translate ↵</button>}
            </div>
            <div className="my-3 h-px bg-[var(--line)]" />
            <div className={label + ' flex items-center gap-2'}>{nameOf(tgt)}{used && output && <span className="normal-case font-sans text-xs border border-line rounded-full px-2 py-0.5">{ENGINES[used]?.name}</span>}</div>
            <div className="mt-2 pl-4 border-l-2 border-[var(--accent)] min-h-[3rem]">
              {loading ? <div className="flex gap-2 pt-3">{[0, 1, 2, 3, 4].map((i) => <span key={i} className="dot-load" style={{ animationDelay: i * 0.12 + 's' }} />)}</div>
                : output ? <p className="text-3xl md:text-4xl font-semibold leading-snug select-text whitespace-pre-wrap"><Reveal text={output} /></p>
                : <p className="font-dot text-2xl text-muted opacity-60">Understood appears here.</p>}
            </div>
            <div className="flex items-center gap-1 h-10 mt-1">
              <IconBtn n="speaker" title="Listen" onClick={() => speak(output, tgt)} disabled={!output} />
              <IconBtn n={copied === 'out' ? 'check' : 'copy'} title="Copy translation" onClick={() => copy(output, 'out')} disabled={!output} />
            </div>
          </div>
          <div className="shrink-0 flex flex-col items-center gap-2 pb-3 pt-1">
            {listening && <div className="flex items-center gap-3 text-sm text-muted"><div className="flex items-end gap-1 h-5">{[0, 1, 2, 3, 4, 5, 6].map((i) => <span key={i} className="eq-bar" style={{ animationDelay: i * 0.1 + 's' }} />)}</div>{SR ? `Translates after ${settings.silence}s of silence, or tap again` : 'Recording… tap again to translate'}</div>}
            <Orb live={listening} onClick={dictate} />
          </div>
        </main>
      ) : (
        <main className="flex-1 min-h-0 w-full max-w-3xl mx-auto flex flex-col pt-2">
          {half('B', true)}
          <div className="shrink-0 flex items-center gap-3 px-5 py-1"><span className="h-px flex-1 bg-[var(--line)]" /><span className="w-2.5 h-2.5 rounded-full bg-accent shadow-[0_0_10px_var(--accent)]" /><span className="h-px flex-1 bg-[var(--line)]" /></div>
          {half('A', false)}
        </main>
      )}

      {error && <div className="fixed z-50 top-16 left-1/2 -translate-x-1/2 w-[92vw] max-w-lg fade-in glass flex items-start justify-between gap-3 rounded-2xl border border-red-400/50 px-4 py-3 text-[15px]"><span>{error}</span><button onClick={() => setError('')} aria-label="Dismiss"><Icon n="x" c="w-5 h-5" /></button></div>}
      {(pageShow || showT) && (
        <div data-badge className="fixed left-0 top-0 z-50 pointer-events-none" style={{ transform: `translate(${pos.current.x + 18}px, ${pos.current.y + 18}px)` }}>
          <div className="glass rounded-2xl border border-line px-3 py-1.5 shadow-lg"><span className="font-dot text-xl">{pageShow ? pagePct : pctT}%</span><span className="ml-2 text-xs text-muted">{pageShow ? 'Loading' : 'Translating'}</span>
            <div className="mt-1 h-0.5 rounded bg-[var(--line)]"><div className="h-full rounded bg-accent transition-all" style={{ width: (pageShow ? pagePct : pctT) + '%' }} /></div></div>
        </div>
      )}

      {(sheet === 'from' || sheet === 'to') && <LangSheet title={sheet === 'from' ? 'Translate from' : 'Translate to'} value={sheet === 'from' ? src : tgt} allowAuto={sheet === 'from' && mode === 'translate'} recent={recent} onPick={(c) => pickLang(sheet, c)} onClose={() => setSheet(null)} />}
      {sheet === 'history' && (
        <Sheet title="History" onClose={() => setSheet(null)}>
          {history.length === 0 && <p className="text-muted">Your translations will appear here.</p>}
          <div className="space-y-1">{history.map((h, i) => (
            <button key={i} onClick={() => { setMode('translate'); setInput(h.input); setOutput(h.output); setDoneText(h.input); setSrc(h.src); setTgt(h.tgt); setSheet(null); }} className="w-full text-left px-3 py-2 rounded-xl hover-soft">
              <div className="truncate">{h.input}</div><div className="truncate text-sm text-muted">{nameOf(h.src)} → {nameOf(h.tgt)} · {h.output}</div>
            </button>))}</div>
          {history.length > 0 && <button onClick={() => { setHistory([]); store.set('history', []); }} className="mt-3 text-sm text-muted hover:text-red-500">Clear history</button>}
        </Sheet>
      )}
      {sheet === 'settings' && (
        <Sheet title="Settings" onClose={() => setSheet(null)}>
          <div className="space-y-5">
            <div className="rounded-2xl border border-line p-3">
              <div className={label}>Translation engine</div>
              <div className="mt-1 font-medium">{chipText}</div>
              <div className="text-sm text-muted">Switch engines anytime from the small label under the language bar.</div>
              <button onClick={() => setSheet('pro')} className="mt-3 w-full px-4 py-2.5 rounded-full bg-ink font-semibold">{engine === 'auto' ? 'Connect your own engine' : 'Manage your engines'}</button>
            </div>
            <div className="flex items-center justify-between gap-4"><div><div className="font-medium">Read translation aloud</div><div className="text-sm text-muted">Speaks after each translation</div></div><Toggle on={settings.autoRead} onChange={(v) => setSettings({ ...settings, autoRead: v })} /></div>
            <div className="flex items-center justify-between gap-4"><div><div className="font-medium">Voice-reactive glow</div><div className="text-sm text-muted">Orb pulses with your voice. Turn off if the mic misbehaves.</div></div><Toggle on={settings.glow} onChange={(v) => setSettings({ ...settings, glow: v })} /></div>
            <div><div className="flex justify-between"><span className="font-medium">Silence before translating</span><span className="text-muted">{settings.silence}s</span></div>
              <input type="range" min="1" max="30" value={settings.silence} onChange={(e) => setSettings({ ...settings, silence: +e.target.value })} className="w-full accent-[var(--accent)]" /></div>
            <div><div className="flex justify-between"><span className="font-medium">Speech speed</span><span className="text-muted">{settings.speed.toFixed(1)}x</span></div>
              <input type="range" min="0.6" max="1.4" step="0.1" value={settings.speed} onChange={(e) => setSettings({ ...settings, speed: +e.target.value })} className="w-full accent-[var(--accent)]" /></div>
            <button onClick={() => setSheet('adv')} className="w-full flex items-center justify-between rounded-2xl border border-line px-3 py-3 hover-soft"><span>Advanced</span><span className="text-muted">Engines, usage, offline, backup ›</span></button>
            <details className="rounded-2xl border border-line p-3 text-[15px]">
              <summary className="cursor-pointer font-medium">How voice works on this device</summary>
              <div className="mt-2 space-y-2 text-muted">
                <p><b className="text-main">Listening:</b> {SR ? 'Uses your browser’s speech recognition. It usually sends your audio to the browser maker (Google in Chrome, Microsoft in Edge), so it needs internet.' : cfgs.openai?.key ? 'This browser has no speech recognition, so Sutra records your voice and transcribes it with your OpenAI key.' : 'This browser cannot listen. You can type, or add an OpenAI key under Connect an engine to enable voice input.'}</p>
                <p><b className="text-main">Speaking ({nameOf(tgt)}):</b> {hasVoice ? 'Uses a voice installed on your device (works offline).' : cfgs.google?.key ? 'No device voice for this language, so Sutra uses Google’s cloud voice with your key.' : `No ${nameOf(tgt)} voice on this device. Install one in your system settings, or add a Google key under Connect an engine for cloud voices.`}</p>
              </div>
            </details>
          </div>
        </Sheet>
      )}
      {sheet === 'pro' && (
        <Sheet title="Connect an engine" onClose={() => setSheet(null)}>
          {!ack ? (
            <div className="space-y-4">
              <Trust />
              <button onClick={() => { setAck(true); store.set('sutra.ack', true); }} className="w-full px-4 py-2.5 rounded-full bg-ink font-semibold">Got it</button>
            </div>
          ) : (<>
            <div className="flex flex-wrap gap-2 mb-3">{PRO.map((id) => (
              <button key={id} onClick={() => setProTab(id)} className={`px-3 py-1.5 rounded-full border text-sm ${proTab === id ? 'border-[var(--accent)] text-accent' : 'border-line text-muted'}`}>{SHORT[id]}{engine === id ? ' ●' : cfgs[id] ? ' ✓' : ''}</button>))}</div>
            <EngineSetup key={proTab} id={proTab} cfg={cfgs[proTab]}
              onSave={(v, tested) => { saveCfg(proTab, v); if (tested) markVerified(proTab, v); useEngine(proTab); setSheet(null); }}
              onClear={() => { saveCfg(proTab, null); if (engine === proTab) useEngine('auto'); }} />
          </>)}
        </Sheet>
      )}
      {sheet === 'adv' && (
        <Sheet title="Advanced" onClose={() => setSheet(null)}>
          <div className="flex gap-2 overflow-x-auto pb-2 mb-3">{[['engines', 'Engines'], ['usage', 'Usage'], ['offline', 'Offline'], ['backup', 'Backup'], ['app', 'App'], ['about', 'About']].map(([k, t]) => (
            <button key={k} onClick={() => { setAdvTab(k); setNote(''); }} className={`shrink-0 px-3 py-1.5 rounded-full border text-sm ${advTab === k ? 'border-[var(--accent)] text-accent' : 'border-line text-muted'}`}>{t}</button>))}</div>
          {advTab === 'engines' && (
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-1.5 text-sm mb-1">{['Voice', 'Text', 'Engine', 'Translation', 'Voice'].map((x, i) => (
                <span key={i} className="flex items-center gap-1.5"><span className={`px-2.5 py-1 rounded-full border ${x === 'Engine' ? 'border-[var(--accent)] text-accent' : 'border-line text-muted'}`}>{x}</span>{i < 4 && <span className="text-muted">→</span>}</span>))}</div>
              {[['On-device', 'Runs inside your browser. Private, and offline once a pack is downloaded.'], ['MyMemory', 'Free web service for any browser. About 5,000 characters a day.'], ['Google · Microsoft', 'Cloud translators. Fast and consistent. Needs your key.'], ['OpenAI · Gemini · Custom', 'AI models with natural phrasing. Needs your key.'], ['Auto', 'On-device first, then MyMemory.']].map(([n, d]) => (
                <div key={n} className="rounded-2xl border border-line px-3 py-2"><div className="font-medium">{n}</div><div className="text-sm text-muted">{d}</div></div>))}
            </div>
          )}
          {advTab === 'usage' && (
            <div className="space-y-3">
              <Card t="MyMemory today"><div className="h-2 rounded bg-[var(--line)]"><div className="h-full rounded bg-accent transition-all" style={{ width: mmPct + '%' }} /></div><div className="text-sm text-muted">{mmPct}% used · about {mmUsed.toLocaleString()} of {MM_LIMIT.toLocaleString()} characters</div></Card>
              {['chrome', 'mymemory', ...PRO].filter((id) => stats[id]).map((id) => (
                <div key={id} className="rounded-2xl border border-line px-3 py-2"><div className="flex justify-between"><span className="font-medium">{ENGINES[id].name}</span>{DASH[id] && cfgs[id] && <a href={DASH[id]} target="_blank" rel="noreferrer" className="text-sm text-accent">Dashboard ↗</a>}</div>
                  <div className="text-sm text-muted">{stats[id].n} requests · {stats[id].chars.toLocaleString()} characters · avg {avg(id)} ms · last {stats[id].last} ms</div></div>))}
              {!Object.keys(stats).length && <p className="text-muted text-sm">Nothing yet. Translate something first.</p>}
              <p className="text-xs text-muted">Sutra counts its own use. Browsers cannot read your provider’s credits, so open its dashboard for the exact figure. The MyMemory percentage is an estimate.</p>
              <button onClick={() => { setStats({}); store.set('sutra.stats', {}); }} className="text-sm text-muted hover:text-red-500">Reset counters</button>
            </div>
          )}
          {advTab === 'offline' && (
            <div className="space-y-3">
              <Card t="Offline translation">
                <p className="text-sm text-muted">Download a language pair once. It then translates with no internet (Chrome or Edge on a computer).</p>
                <div className="flex items-center gap-2">
                  {['s', 't'].map((k, i) => <span key={k} className="contents">{i === 1 && <span className="text-muted">→</span>}<select value={pk[k]} onChange={(e) => setPk({ ...pk, [k]: e.target.value })} className="flex-1 min-w-0 px-3 py-2 rounded-xl bg-surface2 border border-line">{languages.map((l) => <option key={l.code} value={l.code}>{l.name}</option>)}</select></span>)}
                </div>
                <button onClick={() => downloadPack(pk.s, pk.t)} disabled={!!dl} className="w-full px-4 py-2.5 rounded-full bg-ink font-semibold disabled:opacity-60">{dl ? `Downloading ${dl.pct}%` : 'Download pair'}</button>
                {dl && <div className="h-1.5 rounded bg-[var(--line)]"><div className="h-full rounded bg-accent transition-all" style={{ width: dl.pct + '%' }} /></div>}
                {packs.length > 0 && <div className="flex flex-wrap gap-2">{packs.map((k) => <span key={k} className="px-3 py-1 rounded-full border border-line text-sm">{k.split('>').map(nameOf).join(' → ')} ✓</span>)}</div>}
                <p className="text-xs text-muted">Your browser stores these itself, so they are not files you can copy. Which languages exist depends on Chrome.</p>
              </Card>
              <Card t="Offline voice">
                <div className="flex items-center justify-between gap-4"><div><div className="font-medium">Listen without internet</div><div className="text-sm text-muted">Needs an installed voice pack</div></div><Toggle on={!!settings.offlineMic} onChange={(v) => setSettings({ ...settings, offlineMic: v })} /></div>
                <button onClick={installVoice} className="w-full px-4 py-2 rounded-full border border-line">Install voice pack for {nameOf(src === 'auto' ? 'en' : src)}</button>
                {note && <div className="text-sm text-accent">{note}</div>}
                <p className="text-xs text-muted">Speaking aloud already works offline with the voices on your device. Face-to-face works offline when the pair and the voices are ready.</p>
              </Card>
            </div>
          )}
          {advTab === 'backup' && (
            <div className="space-y-3">
              <Card t="Save your Sutra">
                <p className="text-sm text-muted">History, settings and usage in one file. Restore it on any device or after clearing your browser.</p>
                <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={withKeys} onChange={(e) => setWithKeys(e.target.checked)} className="accent-[var(--accent)]" />Include my API keys (keep the file private)</label>
                <button onClick={exportData} className="w-full px-4 py-2.5 rounded-full bg-ink font-semibold">Download backup</button>
              </Card>
              <Card t="Restore">
                <input type="file" accept="application/json,.json" onChange={(e) => e.target.files[0] && importData(e.target.files[0])} className="w-full text-sm" />
                {note && <div className="text-sm text-accent">{note}</div>}
              </Card>
            </div>
          )}
          {advTab === 'app' && (
            <div className="space-y-3">
              {installEvt && <button onClick={() => installEvt.prompt()} className="w-full px-4 py-2.5 rounded-full bg-ink font-semibold">Install Sutra</button>}
              <Card t="Install as an app">
                {[['PC', 'Chrome or Edge: tap the install icon at the right end of the address bar.'], ['Android', 'Chrome menu (⋮) → Install app.'], ['iPhone', 'Share → Add to Home Screen.']].map(([n, d]) => <div key={n} className="flex gap-3 text-[15px]"><b className="w-16 shrink-0">{n}</b><span className="text-muted">{d}</span></div>)}
              </Card>
              <Card t="Run it yourself">
                <pre className="text-xs rounded-xl bg-surface2 p-2 overflow-x-auto">{'git clone https://github.com/avdhesh000/sutra.git\ncd sutra/client\nnpm install\nnpm run dev'}</pre>
                <p className="text-sm text-muted">To host your own copy: fork it on GitHub, then Settings → Pages → Source: GitHub Actions.</p>
              </Card>
            </div>
          )}
          {advTab === 'about' && (
            <div className="space-y-3"><Trust /><p className="text-sm text-muted">Sutra · Speak. Understood. Built by <a href={GITHUB} target="_blank" rel="noreferrer" className="text-accent">Avdhesh ↗</a></p></div>
          )}
        </Sheet>
      )}
      {sheet === 'verify' && ENGINES[engine] && !ENGINES[engine].free && (
        <VerifySheet id={engine} cfg={cfgs[engine] || {}} onClose={() => setSheet(null)} onFree={() => { useEngine('auto'); setSheet(null); }}
          onOk={() => { markVerified(engine, cfgs[engine] || {}); setSheet(null); if (input.trim()) doTranslate(); }} />
      )}
    </div>
  );
}
