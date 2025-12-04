import type React from 'react';
import { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { motion, AnimatePresence } from 'framer-motion';
import { useChatStore } from './store/chatStore';
import { EmotionVisualizer } from './components/EmotionVisualizer';
import { EmotionEmoji } from './components/EmotionEmoji';
import { ThemeSwitcher, type Theme } from './components/ThemeSwitcher';
import { FunContent } from './components/FunContent';
import { getThemeColors } from './utils/theme';
import './App.css';

const API_BASE = 'http://127.0.0.1:8000';

function App() {
  const {
    messages,
    isSending,
    backendOnline,
    addUserMessage,
    addAiMessage,
    setIsSending,
    setBackendOnline,
    fusion,
    safety,
  } = useChatStore();
  const [input, setInput] = useState('');
  const [theme, setTheme] = useState<Theme>(() => {
    const saved = localStorage.getItem('empathy-theme');
    return (saved as Theme) || 'default';
  });
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);
  
  const themeColors = getThemeColors(theme);

  useEffect(() => {
    localStorage.setItem('empathy-theme', theme);
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/health`)
      .then(() => setBackendOnline(true))
      .catch(() => setBackendOnline(false));
  }, [setBackendOnline]);

  // Auto-scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async () => {
    const text = input.trim();
    if (!text || isSending) return;

    addUserMessage(text);
    setInput('');
    setIsSending(true);

    try {
      const res = await axios.post(`${API_BASE}/api/chat`, {
        text,
        enable_voice: false,
        enable_face: false,
      });
      const data = res.data;
      addAiMessage(
        data.reply_text,
        { final_label: data.fusion.final_label, mixed: data.fusion.mixed },
        data.safety,
      );
      setBackendOnline(true);
    } catch (err) {
      console.error(err);
      setBackendOnline(false);
      addAiMessage(
        "I’m having trouble reaching my inner processing right now. Could you check that the backend is running on your computer?",
      );
    } finally {
      setIsSending(false);
    }
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      void handleSend();
    }
  };

  return (
    <div className="h-screen bg-white text-charcoal flex items-center justify-center px-2 sm:px-4 py-4 sm:py-6 overflow-hidden">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-6xl bg-white/90 backdrop-blur-sm shadow-2xl rounded-3xl border border-slate-200/50 flex flex-col lg:flex-row overflow-hidden"
      >
        {/* Chat Box - Left Side */}
        <div className="flex-1 flex flex-col overflow-hidden min-h-[600px]">
          <header className={`px-4 sm:px-6 py-4 border-b border-slate-200/50 flex flex-col sm:flex-row items-start sm:items-center justify-between bg-gradient-to-r ${themeColors.headerGradient} backdrop-blur-sm`}>
            <div className="mb-2 sm:mb-0">
              <motion.h1
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.1 }}
                className={`text-xl sm:text-2xl font-bold bg-gradient-to-r ${themeColors.gradient} bg-clip-text text-transparent`}
              >
                AI Empathy Simulator
              </motion.h1>
              <motion.p
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 }}
                className="text-xs sm:text-sm text-slate-600 mt-0.5"
              >
                A calm, emotionally-aware space to put things into words.
              </motion.p>
            </div>
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3, type: 'spring' }}
              className="flex items-center gap-2"
            >
              <ThemeSwitcher currentTheme={theme} onThemeChange={setTheme} />
              <div
                className={`inline-flex items-center gap-2 rounded-full px-3 py-1.5 shadow-sm transition-all ${
                  backendOnline
                    ? 'bg-emerald-50/80 text-emerald-700 border border-emerald-200/50'
                    : 'bg-amber-50/80 text-amber-700 border border-amber-200/50'
                }`}
              >
                <motion.span
                  className={`h-2 w-2 rounded-full ${
                    backendOnline ? 'bg-emerald-500' : 'bg-amber-500'
                  }`}
                  animate={{
                    scale: backendOnline ? [1, 1.2, 1] : 1,
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    ease: 'easeInOut',
                  }}
                />
                <span className="font-medium text-xs">
                  {backendOnline ? 'Connected' : 'Connecting...'}
                </span>
              </div>
            </motion.div>
          </header>

          <main className="flex-1 flex flex-col px-3 sm:px-4 pb-3 pt-4 space-y-3 overflow-hidden">
            <div
              ref={chatContainerRef}
              className="flex-1 overflow-y-auto pr-2 space-y-4 scroll-smooth"
              style={{ scrollbarWidth: 'thin' }}
            >
              <AnimatePresence>
                {messages.length === 0 && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.5, type: 'spring' }}
                    className="text-sm text-slate-500 px-2 py-8 text-center"
                  >
                    <motion.div
                      initial={{ scale: 0 }}
                      animate={{ scale: 1 }}
                      transition={{ delay: 0.2, type: 'spring', stiffness: 200 }}
                      className="text-6xl mb-4"
                    >
                      👋
                    </motion.div>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.3 }}
                      className="mb-2 text-base font-medium"
                    >
                      You can tell me what&apos;s on your mind in any way that feels natural.
                    </motion.p>
                    <motion.p
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      transition={{ delay: 0.4 }}
                      className="text-xs text-slate-400"
                    >
                      I&apos;ll focus less on being clever and more on understanding how it feels for you.
                    </motion.p>
                  </motion.div>
                )}
                {messages.map((m, index) => (
                  <motion.div
                    key={m.id}
                    initial={{ opacity: 0, y: 20, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{
                      duration: 0.4,
                      delay: index * 0.05,
                      type: 'spring',
                      stiffness: 100,
                      damping: 15,
                    }}
                    className={`flex gap-2 ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}
                  >
                    {m.role === 'ai' && (
                      <motion.div
                        initial={{ scale: 0, y: 10 }}
                        animate={{ scale: 1, y: 0 }}
                        transition={{ delay: 0.2, type: 'spring', stiffness: 100, damping: 15 }}
                        className="flex-shrink-0 self-start pt-1"
                      >
                        <EmotionEmoji emotion={m.emotionLabel || 'neutral'} size="sm" />
                      </motion.div>
                    )}
                    <motion.div
                      className={`max-w-[85%] sm:max-w-[75%] rounded-2xl px-4 py-3 text-sm shadow-md backdrop-blur-sm transition-all ${
                        m.role === 'user'
                          ? `bg-gradient-to-br ${themeColors.gradient} text-white rounded-br-sm`
                          : 'bg-white/80 text-charcoal rounded-bl-sm border border-slate-100'
                      }`}
                      whileHover={{ scale: 1.02 }}
                      transition={{ duration: 0.2 }}
                    >
                      <p className="whitespace-pre-wrap leading-relaxed">{m.text}</p>
                      {m.role === 'ai' && m.emotionLabel && (
                        <motion.div
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          transition={{ delay: 0.3 }}
                          className="mt-2 flex items-center gap-1.5"
                        >
                          <span className="text-[10px] text-slate-500 uppercase tracking-wide">
                            Tone:
                          </span>
                          <span className="text-[10px] font-semibold text-slate-700 capitalize">
                            {m.emotionLabel}
                          </span>
                        </motion.div>
                      )}
                      {m.isCrisis && (
                        <motion.div
                          initial={{ opacity: 0, scale: 0.9 }}
                          animate={{ opacity: 1, scale: 1 }}
                          className="mt-2 pt-2 border-t border-coralPeach/30"
                        >
                          <p className="text-[10px] text-coralPeach font-semibold flex items-center gap-1">
                            <span>⚠️</span>
                            <span>This message touched on something potentially serious.</span>
                          </p>
                        </motion.div>
                      )}
                    </motion.div>
                    {m.role === 'user' && (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ delay: 0.2, type: 'spring' }}
                        className="flex-shrink-0 self-end"
                      >
                        <div className={`w-6 h-6 rounded-full bg-gradient-to-br ${themeColors.gradient} flex items-center justify-center text-white text-xs font-semibold`}>
                          U
                        </div>
                      </motion.div>
                    )}
                  </motion.div>
                ))}
              </AnimatePresence>
              <div ref={messagesEndRef} />
            </div>

            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-1 text-xs text-slate-400 h-4 px-2"
            >
              {isSending ? (
                <motion.div
                  initial={{ opacity: 0.2 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.6, repeat: Infinity, repeatType: 'reverse' }}
                  className="flex items-center gap-2"
                >
                  <motion.div
                    className="flex gap-1"
                    animate={{
                      scale: [1, 1.2, 1],
                    }}
                    transition={{
                      duration: 0.6,
                      repeat: Infinity,
                    }}
                  >
                    <span className="text-tealSoft">●</span>
                    <span className="text-coralPeach">●</span>
                    <span className="text-tealSoft">●</span>
                  </motion.div>
                  <span>Listening carefully...</span>
                </motion.div>
              ) : (
                <span className="hidden sm:inline">Press Enter to send, Shift+Enter for new line</span>
              )}
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="flex items-end gap-2 sm:gap-3 px-2 pb-2"
            >
              <textarea
                className="flex-1 resize-none rounded-2xl border border-slate-200/50 bg-white/80 backdrop-blur-sm px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-tealSoft/30 focus:border-tealSoft/50 transition-all shadow-sm"
                rows={2}
                placeholder="Share what's on your mind..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={onKeyDown}
              />
              <motion.button
                type="button"
                onClick={() => void handleSend()}
                disabled={isSending || !input.trim()}
                whileHover={{ scale: input.trim() ? 1.05 : 1 }}
                whileTap={{ scale: input.trim() ? 0.95 : 1 }}
                className={`rounded-full bg-gradient-to-r ${themeColors.gradient} text-white px-5 py-3 text-sm font-semibold shadow-lg disabled:opacity-40 disabled:cursor-not-allowed transition-all flex-shrink-0`}
              >
                {isSending ? (
                  <motion.span
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                  >
                    ⟳
                  </motion.span>
                ) : (
                  'Send'
                )}
              </motion.button>
            </motion.div>
          </main>
        </div>

        {/* Emotion Sidebar - Right Side */}
        <aside className="w-full lg:w-80 border-t lg:border-t-0 lg:border-l border-slate-200/50 bg-gradient-to-b from-white/90 to-ivoryBg/50 backdrop-blur-sm flex flex-col">
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="px-4 sm:px-5 py-4 border-b border-slate-200/50"
          >
            <h2 className="text-sm font-bold text-charcoal flex items-center gap-2">
              <span className="text-lg">💭</span>
              <span>Emotion Overview</span>
            </h2>
            <p className="text-xs text-slate-500 mt-1.5">
              A gentle sense of your emotional tone
            </p>
          </motion.div>
          <div className="flex-1 px-4 sm:px-5 py-4 overflow-y-auto">
            <AnimatePresence mode="wait">
              {fusion ? (
                <motion.div
                  key="emotion-display"
                  initial={{ opacity: 0, scale: 0.9, y: 20 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.9, y: -20 }}
                  transition={{ duration: 0.5, type: 'spring', stiffness: 100 }}
                  className="space-y-4"
                >
                  <motion.div
                    initial={{ scale: 0.8 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: 'spring', stiffness: 150 }}
                    className="flex justify-center py-6"
                  >
                    <EmotionVisualizer emotion={fusion.final_label} />
                  </motion.div>
                  {fusion.mixed && (
                    <motion.div
                      initial={{ opacity: 0, x: -10 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3, type: 'spring' }}
                      className="rounded-xl bg-amber-50/50 border border-amber-200/50 px-3 py-2"
                    >
                      <p className="text-[11px] text-amber-700 flex items-center gap-1">
                        <motion.span
                          animate={{ rotate: 360 }}
                          transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                        >
                          🔄
                        </motion.span>
                        <span>Multiple emotions detected</span>
                      </p>
                    </motion.div>
                  )}
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 }}
                    className="mt-4"
                  >
                    <FunContent />
                  </motion.div>
                  {safety?.is_crisis && safety.safety_message && (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.2 }}
                      className="rounded-2xl border-2 border-coralPeach/50 bg-gradient-to-br from-coralPeach/10 to-red-50/50 backdrop-blur-sm px-4 py-4 shadow-lg"
                    >
                      <p className="text-xs font-bold text-coralPeach mb-2 flex items-center gap-2">
                        <motion.span
                          animate={{ rotate: [0, 10, -10, 0] }}
                          transition={{ duration: 1, repeat: Infinity }}
                        >
                          ⚠️
                        </motion.span>
                        <span>Safety Reminder</span>
                      </p>
                      <p className="text-[11px] text-slate-700 leading-relaxed whitespace-pre-wrap">
                        {safety.safety_message}
                      </p>
                    </motion.div>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="empty-state"
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  transition={{ duration: 0.5, type: 'spring' }}
                  className="flex flex-col items-center justify-center h-full text-center px-4 space-y-4"
                >
                  <motion.div
                    animate={{
                      y: [0, -15, 0],
                      scale: [1, 1.1, 1],
                    }}
                    transition={{
                      duration: 3,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="text-7xl mb-4"
                  >
                    😊
                  </motion.div>
                  <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.2 }}
                    className="text-xs text-slate-500 leading-relaxed mb-4"
                  >
                    As you share, this space will reflect your emotional tone—never as a diagnosis,
                    just as a gentle understanding.
                  </motion.p>
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                  >
                    <FunContent />
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </aside>
      </motion.div>
    </div>
  );
}

export default App;
