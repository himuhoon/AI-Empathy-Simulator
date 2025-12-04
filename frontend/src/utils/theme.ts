import type { Theme } from '../components/ThemeSwitcher';

export const themeColors: Record<Theme, { primary: string; secondary: string; gradient: string; headerGradient: string }> = {
  default: {
    primary: '#0891B2', // cyan-700
    secondary: '#F97316', // orange-500
    gradient: 'from-cyan-600 to-orange-500',
    headerGradient: 'from-cyan-600/15 via-orange-500/15 to-cyan-600/15',
  },
  ocean: {
    primary: '#0EA5E9', // sky-400
    secondary: '#0369A1', // sky-700
    gradient: 'from-sky-400 to-sky-700',
    headerGradient: 'from-sky-400/15 via-sky-700/15 to-sky-400/15',
  },
  sunset: {
    primary: '#F97316', // orange-500
    secondary: '#DC2626', // red-600
    gradient: 'from-orange-500 to-red-600',
    headerGradient: 'from-orange-500/15 via-red-600/15 to-orange-500/15',
  },
  forest: {
    primary: '#16A34A', // green-600
    secondary: '#059669', // emerald-600
    gradient: 'from-green-600 to-emerald-600',
    headerGradient: 'from-green-600/15 via-emerald-600/15 to-green-600/15',
  },
  space: {
    primary: '#7C3AED', // violet-600
    secondary: '#2563EB', // blue-600
    gradient: 'from-violet-600 to-blue-600',
    headerGradient: 'from-violet-600/15 via-blue-600/15 to-violet-600/15',
  },
  candy: {
    primary: '#EC4899', // pink-500
    secondary: '#F43F5E', // rose-500
    gradient: 'from-pink-500 to-rose-500',
    headerGradient: 'from-pink-500/15 via-rose-500/15 to-pink-500/15',
  },
};

export function getThemeColors(theme: Theme) {
  return themeColors[theme] || themeColors.default;
}

