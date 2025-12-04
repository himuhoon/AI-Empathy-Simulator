import { motion } from 'framer-motion';
import { useEffect, useState } from 'react';

interface EmotionEmojiProps {
  emotion: string;
  size?: 'sm' | 'md' | 'lg';
}

const emotionEmojis: Record<string, string> = {
  joy: '😊',
  happiness: '😊',
  happy: '😊',
  sadness: '😢',
  sad: '😢',
  anger: '😠',
  angry: '😠',
  fear: '😨',
  anxious: '😰',
  anxiety: '😰',
  surprise: '😲',
  neutral: '😐',
  disgust: '😖',
};

export function EmotionEmoji({ emotion, size = 'md' }: EmotionEmojiProps) {
  const [isAnimating, setIsAnimating] = useState(true);
  const emoji = emotionEmojis[emotion?.toLowerCase()] || '😐';

  const sizeClasses = {
    sm: 'text-4xl',
    md: 'text-6xl',
    lg: 'text-9xl',
  };

  useEffect(() => {
    setIsAnimating(true);
    const timer = setTimeout(() => setIsAnimating(false), 2000);
    return () => clearTimeout(timer);
  }, [emotion]);

  return (
    <motion.div
      className={`${sizeClasses[size]} select-none`}
      animate={
        isAnimating
          ? {
              scale: [1, 1.2, 1],
              rotate: [0, 5, -5, 0],
              y: [0, -15, 0],
            }
          : {
              scale: 1,
              rotate: 0,
              y: 0,
            }
      }
      transition={{
        duration: 0.8,
        ease: 'easeInOut',
        type: 'spring',
        stiffness: 80,
        damping: 20,
      }}
    >
      <motion.span
        animate={{
          filter: [
            'drop-shadow(0 0 0px rgba(0,0,0,0))',
            'drop-shadow(0 0 20px rgba(8, 145, 178, 0.8))',
            'drop-shadow(0 0 0px rgba(0,0,0,0))',
          ],
          textShadow: [
            '0 0 0px rgba(0,0,0,0)',
            '0 0 25px rgba(8, 145, 178, 0.6)',
            '0 0 0px rgba(0,0,0,0)',
          ],
        }}
        transition={{
          duration: 2.5,
          repeat: Infinity,
          repeatType: 'reverse',
          ease: 'easeInOut',
        }}
      >
        {emoji}
      </motion.span>
    </motion.div>
  );
}

