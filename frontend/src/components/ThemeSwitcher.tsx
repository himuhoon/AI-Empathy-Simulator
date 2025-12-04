import { motion, AnimatePresence } from 'framer-motion';
import { useState } from 'react';

export type Theme = 'default' | 'ocean' | 'sunset' | 'forest' | 'space' | 'candy';

interface ThemeSwitcherProps {
  currentTheme: Theme;
  onThemeChange: (theme: Theme) => void;
}

const themes: { name: Theme; label: string; emoji: string; colors: string[] }[] = [
  { name: 'default', label: 'Default', emoji: '🎨', colors: ['from-tealSoft', 'to-coralPeach'] },
  { name: 'ocean', label: 'Ocean', emoji: '🌊', colors: ['from-blue-400', 'to-cyan-300'] },
  { name: 'sunset', label: 'Sunset', emoji: '🌅', colors: ['from-orange-400', 'to-pink-500'] },
  { name: 'forest', label: 'Forest', emoji: '🌲', colors: ['from-green-500', 'to-emerald-400'] },
  { name: 'space', label: 'Space', emoji: '🚀', colors: ['from-purple-600', 'to-indigo-500'] },
  { name: 'candy', label: 'Candy', emoji: '🍭', colors: ['from-pink-400', 'to-rose-300'] },
];

export function ThemeSwitcher({ currentTheme, onThemeChange }: ThemeSwitcherProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <motion.button
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/80 backdrop-blur-sm border border-slate-200/50 shadow-sm hover:shadow-md transition-all"
      >
        <span className="text-lg">
          {themes.find((t) => t.name === currentTheme)?.emoji}
        </span>
        <span className="text-xs font-medium text-slate-700 hidden sm:inline">Theme</span>
        <motion.span
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="text-xs"
        >
          ▼
        </motion.span>
      </motion.button>

      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-10"
            />
            <motion.div
              initial={{ opacity: 0, y: -10, scale: 0.95 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: -10, scale: 0.95 }}
              transition={{ duration: 0.2 }}
              className="absolute top-full mt-2 right-0 bg-white/95 backdrop-blur-md rounded-2xl shadow-xl border border-slate-200/50 p-2 z-20 min-w-[180px]"
            >
              <div className="grid grid-cols-2 gap-2">
                {themes.map((theme) => (
                  <motion.button
                    key={theme.name}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => {
                      onThemeChange(theme.name);
                      setIsOpen(false);
                    }}
                    className={`p-3 rounded-xl transition-all ${
                      currentTheme === theme.name
                        ? 'bg-gradient-to-br ' + theme.colors.join(' ') + ' text-white shadow-lg'
                        : 'bg-slate-50 hover:bg-slate-100 text-slate-700'
                    }`}
                  >
                    <div className="text-2xl mb-1">{theme.emoji}</div>
                    <div className="text-[10px] font-semibold">{theme.label}</div>
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}


