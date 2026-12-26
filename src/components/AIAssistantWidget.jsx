import React, { useEffect, useRef, useState } from 'react';
import { Bot, Loader2, Mic, MicOff, Send, Volume2, X } from 'lucide-react';
import { toast } from 'react-toastify';
import api from '../services/api';
import { useLanguage } from '../context/LanguageContext';

export default function AIAssistantWidget({ embedded = false }) {
  const { lang, setLang, languages, currentLanguage } = useLanguage();
  const [open, setOpen] = useState(embedded);
  const [messages, setMessages] = useState([
    {
      role: 'assistant',
      content:
        'Hello! I am **AgriConnect AI Assistant**. Ask me about listing crops, live bidding, sample market prices, reward points, equipment discounts, or the buyer wallet!',
      provider: 'welcome',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [sessionKey, setSessionKey] = useState(() => localStorage.getItem('agriconnect_ai_sess') || '');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, open]);

  useEffect(() => {
    if (sessionKey && open) {
      api
        .get('/api/ai/history', { params: { session_key: sessionKey } })
        .then(({ data }) => {
          if (data.messages?.length) {
            setMessages(data.messages);
          }
        })
        .catch(() => {});
    }
  }, [open]);

  const speakText = (text) => {
    if (!('speechSynthesis' in window)) {
      toast.info('Text-to-speech is not supported in this browser.');
      return;
    }
    window.speechSynthesis.cancel();
    const clean = text.replace(/[*`#]/g, '');
    const utter = new SpeechSynthesisUtterance(clean);
    utter.lang = currentLanguage.speech || 'en-IN';
    window.speechSynthesis.speak(utter);
  };

  const sendMessage = async (textOverride, isVoice = false) => {
    const content = (textOverride ?? input).trim();
    if (!content || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'user', content }]);
    setLoading(true);
    try {
      const endpoint = isVoice ? '/api/ai/voice' : '/api/ai/chat';
      const body = isVoice
        ? { transcript: content, language: lang, session_key: sessionKey || undefined }
        : { message: content, language: lang, session_key: sessionKey || undefined };
      const { data } = await api.post(endpoint, body);
      if (data.session_key) {
        setSessionKey(data.session_key);
        localStorage.setItem('agriconnect_ai_sess', data.session_key);
      }
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: data.reply, provider: data.provider },
      ]);
      if (isVoice) speakText(data.reply);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: 'Unable to reach the AI service right now. Please make sure the backend server is running.',
          provider: 'error',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const startVoice = () => {
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRec) {
      toast.warning('Voice input (Web Speech API) is not supported in this browser. Try Chrome or Edge.');
      return;
    }
    const rec = new SpeechRec();
    rec.lang = currentLanguage.speech || 'en-IN';
    rec.interimResults = false;
    setListening(true);
    rec.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setListening(false);
      sendMessage(transcript, true);
    };
    rec.onerror = () => {
      setListening(false);
      toast.info(`Voice recognition unavailable for ${currentLanguage.name}. Please type your question.`);
    };
    rec.onend = () => setListening(false);
    rec.start();
  };

  const renderFormatted = (txt) => {
    const parts = txt.split(/(\*\*.*?\*\*)/g);
    return parts.map((p, i) =>
      p.startsWith('**') && p.endsWith('**') ? (
        <strong key={i} className="font-semibold text-slate-900">
          {p.slice(2, -2)}
        </strong>
      ) : (
        <span key={i}>{p}</span>
      )
    );
  };

  const chatBox = (
    <div
      className={`flex flex-col overflow-hidden bg-white ${
        embedded
          ? 'h-[600px] w-full rounded-2xl border border-slate-200 shadow-soft'
          : 'fixed bottom-20 right-4 z-50 h-[520px] w-[355px] max-w-[calc(100vw-2rem)] rounded-2xl border border-emerald-900/15 shadow-2xl sm:right-6'
      }`}
    >
      {/* Header */}
      <div className="flex items-center justify-between bg-gradient-to-r from-[#105C36] to-[#16834A] px-4 py-3 text-white">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/15">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <p className="text-sm font-bold leading-tight">AgriConnect AI Assistant</p>
            <p className="text-[10px] text-emerald-100">Multilingual • Voice Ready • Smart Fallback</p>
          </div>
        </div>
        {!embedded && (
          <button
            onClick={() => setOpen(false)}
            className="rounded-lg p-1 text-emerald-100 hover:bg-white/15 hover:text-white"
            aria-label="Close chat"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      {/* Language selector bar */}
      <div className="flex items-center justify-between border-b border-slate-100 bg-[#F7FAF7] px-3 py-1.5 text-xs">
        <span className="font-semibold text-slate-600">Language:</span>
        <select
          value={lang}
          onChange={(e) => setLang(e.target.value)}
          className="rounded-lg border border-slate-200 bg-white px-2 py-1 text-xs font-medium text-slate-700 focus:border-[#16834A] focus:outline-none"
        >
          {languages.map((l) => (
            <option key={l.code} value={l.code}>
              {l.native} ({l.name})
            </option>
          ))}
        </select>
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto p-3.5">
        {messages.map((m, idx) => (
          <div key={idx} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
            <div
              className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed whitespace-pre-wrap ${
                m.role === 'user'
                  ? 'rounded-br-sm bg-[#16834A] text-white'
                  : 'rounded-bl-sm bg-[#F2FAF4] text-slate-800 border border-emerald-900/5'
              }`}
            >
              {m.role === 'assistant' ? renderFormatted(m.content) : m.content}
              {m.role === 'assistant' && (
                <div className="mt-1.5 flex items-center justify-between gap-2 border-t border-emerald-900/10 pt-1 text-[10px] text-slate-500">
                  <span>{m.provider === 'local-fallback' ? 'Local Smart Fallback' : m.provider || 'AI'}</span>
                  <button
                    onClick={() => speakText(m.content)}
                    className="flex items-center gap-1 font-semibold text-[#16834A] hover:underline"
                    title="Read aloud"
                  >
                    <Volume2 className="h-3 w-3" /> Listen
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-4 w-4 animate-spin text-[#16834A]" />
            Thinking...
          </div>
        )}
        <div ref={endRef} />
      </div>

      {/* Quick Prompts */}
      <div className="flex gap-1.5 overflow-x-auto border-t border-slate-100 bg-slate-50 px-3 py-2">
        {['How to list crops?', 'Wheat price', 'My reward points', 'Equipment offers'].map((chip) => (
          <button
            key={chip}
            onClick={() => sendMessage(chip)}
            className="whitespace-nowrap rounded-full border border-emerald-700/20 bg-white px-2.5 py-1 text-[11px] font-medium text-[#105C36] hover:bg-[#F2FAF4]"
          >
            {chip}
          </button>
        ))}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
        className="flex items-center gap-2 border-t border-slate-200 bg-white p-2.5"
      >
        <button
          type="button"
          onClick={startVoice}
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border transition ${
            listening
              ? 'animate-pulse border-red-400 bg-red-50 text-red-600'
              : 'border-slate-200 bg-slate-50 text-[#105C36] hover:border-[#16834A]'
          }`}
          title="Voice input"
        >
          {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
        </button>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about crops, bids, prices..."
          className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs focus:border-[#16834A] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#16834A] text-white transition hover:bg-[#105C36] disabled:opacity-50"
          aria-label="Send message"
        >
          <Send className="h-4 w-4" />
        </button>
      </form>
    </div>
  );

  if (embedded) return chatBox;

  return (
    <>
      {open && chatBox}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-4 z-50 flex items-center gap-2 rounded-full bg-gradient-to-r from-[#16834A] to-[#105C36] px-4 py-3 text-sm font-bold text-white shadow-xl transition hover:scale-105 sm:right-6"
        aria-label="Open AgriConnect AI Assistant"
      >
        <Bot className="h-5 w-5" />
        <span className="hidden sm:inline">Ask AI</span>
      </button>
    </>
  );
}
