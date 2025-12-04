import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

const funFacts = [
  "Did you know? Smiling can actually make you feel happier! 😊",
  "Fun fact: Laughing for 10-15 minutes can burn up to 40 calories! 😂",
  "Interesting: Hugs release oxytocin, the 'love hormone'! 🤗",
  "Cool tip: Deep breathing can help reduce stress in just 60 seconds! 🧘",
  "Amazing: Listening to music can boost your mood instantly! 🎵",
  "Pro tip: Writing down your thoughts can help clear your mind! ✍️",
  "Fun fact: Spending time in nature reduces anxiety! 🌳",
  "Did you know? Gratitude practices can increase happiness! 🙏",
];

const encouragingQuotes = [
  "You're doing great! Keep going! 💪",
  "Every day is a fresh start! 🌟",
  "You're stronger than you think! ✨",
  "Small steps lead to big changes! 🚶",
  "You've got this! Believe in yourself! 🌈",
  "Progress, not perfection! 📈",
  "You're amazing just as you are! 🌸",
];

export function FunContent() {
  const [funFact, setFunFact] = useState(funFacts[0]);
  const [quote, setQuote] = useState(encouragingQuotes[0]);

  useEffect(() => {
    const interval = setInterval(() => {
      setFunFact(funFacts[Math.floor(Math.random() * funFacts.length)]);
      setQuote(encouragingQuotes[Math.floor(Math.random() * encouragingQuotes.length)]);
    }, 8000);

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-3">
      <motion.div
        key={funFact}
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.5 }}
        className="rounded-xl bg-gradient-to-br from-blue-50 to-cyan-50 border border-blue-100/50 p-3"
      >
        <p className="text-xs text-blue-800 leading-relaxed">{funFact}</p>
      </motion.div>

      <motion.div
        key={quote}
        initial={{ opacity: 0, x: -10 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: 10 }}
        transition={{ duration: 0.5, delay: 0.2 }}
        className="rounded-xl bg-gradient-to-br from-purple-50 to-pink-50 border border-purple-100/50 p-3"
      >
        <p className="text-xs text-purple-800 leading-relaxed font-medium">{quote}</p>
      </motion.div>
    </div>
  );
}

