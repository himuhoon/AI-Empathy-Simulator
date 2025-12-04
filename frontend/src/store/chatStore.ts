import { create } from 'zustand';

export type Role = 'user' | 'ai';

export interface ChatMessage {
  id: string;
  role: Role;
  text: string;
  timestamp: string;
  emotionLabel?: string;
  isCrisis?: boolean;
}

export interface SafetyInfo {
  is_crisis: boolean;
  category: string | null;
  safety_message: string | null;
}

export interface FusionInfo {
  final_label: string;
  mixed: boolean;
}

interface ChatState {
  messages: ChatMessage[];
  isSending: boolean;
  backendOnline: boolean;
  fusion?: FusionInfo;
  safety?: SafetyInfo;
  addUserMessage: (text: string) => ChatMessage;
  addAiMessage: (text: string, fusion?: FusionInfo, safety?: SafetyInfo) => void;
  setIsSending: (value: boolean) => void;
  setBackendOnline: (value: boolean) => void;
}

export const useChatStore = create<ChatState>((set, get) => ({
  messages: [],
  isSending: false,
  backendOnline: true,
  fusion: undefined,
  safety: undefined,

  addUserMessage: (text: string) => {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'user',
      text,
      timestamp: new Date().toISOString(),
    };
    set((state) => ({ messages: [...state.messages, message] }));
    return message;
  },

  addAiMessage: (text: string, fusion?: FusionInfo, safety?: SafetyInfo) => {
    const message: ChatMessage = {
      id: crypto.randomUUID(),
      role: 'ai',
      text,
      timestamp: new Date().toISOString(),
      emotionLabel: fusion?.final_label,
      isCrisis: safety?.is_crisis,
    };
    set((state) => ({
      messages: [...state.messages, message],
      fusion: fusion ?? state.fusion,
      safety: safety ?? state.safety,
    }));
  },

  setIsSending: (value: boolean) => set({ isSending: value }),
  setBackendOnline: (value: boolean) => set({ backendOnline: value }),
}));


