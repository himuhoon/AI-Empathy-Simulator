import { motion } from 'framer-motion';
import { EmotionEmoji } from './EmotionEmoji';

interface EmotionVisualizerProps {
  emotion: string;
  confidence?: number;
}

export function EmotionVisualizer({ emotion, confidence = 0.8 }: EmotionVisualizerProps) {
  if (!emotion) return null;

  const emotionColors: Record<string, string> = {
    joy: 'from-yellow-200 to-yellow-400',
    happiness: 'from-yellow-200 to-yellow-400',
    happy: 'from-yellow-200 to-yellow-400',
    sadness: 'from-blue-200 to-blue-400',
    sad: 'from-blue-200 to-blue-400',
    anger: 'from-red-200 to-red-400',
    angry: 'from-red-200 to-red-400',
    fear: 'from-purple-200 to-purple-400',
    anxious: 'from-orange-200 to-orange-400',
    anxiety: 'from-orange-200 to-orange-400',
    surprise: 'from-pink-200 to-pink-400',
    neutral: 'from-gray-200 to-gray-400',
    disgust: 'from-green-200 to-green-400',
  };

  const colorClass = emotionColors[emotion?.toLowerCase()] || 'from-gray-200 to-gray-400';

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      transition={{ duration: 0.3 }}
      className="flex flex-col items-center gap-3"
    >
      <div className="relative">
        <motion.div
          className={`absolute inset-0 rounded-full bg-gradient-to-br ${colorClass} opacity-20 blur-xl`}
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.2, 0.3, 0.2],
          }}
          transition={{
            duration: 2,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
        />
        <EmotionEmoji emotion={emotion} size="lg" />
      </div>
      <div className="text-center">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="text-sm font-semibold text-charcoal capitalize"
        >
          {emotion}
        </motion.p>
        {confidence && (
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${confidence * 100}%` }}
            transition={{ delay: 0.3, duration: 0.5 }}
            className="h-1 bg-gradient-to-r from-tealSoft to-coralPeach rounded-full mt-2"
          />
        )}
      </div>
    </motion.div>
  );
}

