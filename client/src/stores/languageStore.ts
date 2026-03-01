import { create } from 'zustand';

export type Language = 'hi' | 'en' | 'mr' | 'gu' | 'ta' | 'te';

interface LanguageStore {
    language: Language;
    voiceEnabled: boolean;
    setLanguage: (lang: Language) => void;
    toggleVoice: () => void;
}

export const useLanguageStore = create<LanguageStore>((set) => ({
    language: 'hi',
    voiceEnabled: true,
    setLanguage: (lang) => set({ language: lang }),
    toggleVoice: () => set((state) => ({ voiceEnabled: !state.voiceEnabled })),
}));
