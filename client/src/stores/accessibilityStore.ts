import { create } from 'zustand';

interface AccessibilityPreferences {
    fontSize: 'SMALL' | 'MEDIUM' | 'LARGE' | 'EXTRA_LARGE';
    contrastMode: 'normal' | 'high_yellow_black' | 'high_white_black' | 'high_black_white';
    reducedMotion: boolean;
    dwellEnabled: boolean;
    dwellTime: number; // in ms
}

interface AccessibilityStore {
    preferences: AccessibilityPreferences;
    updatePreferences: (prefs: Partial<AccessibilityPreferences>) => void;
    resetPreferences: () => void;
}

const defaultPreferences: AccessibilityPreferences = {
    fontSize: 'MEDIUM',
    contrastMode: 'normal',
    reducedMotion: false,
    dwellEnabled: false,
    dwellTime: 1500,
};

export const useAccessibilityStore = create<AccessibilityStore>((set) => ({
    preferences: defaultPreferences,
    updatePreferences: (prefs) => set((state) => ({ preferences: { ...state.preferences, ...prefs } })),
    resetPreferences: () => set({ preferences: defaultPreferences }),
}));
