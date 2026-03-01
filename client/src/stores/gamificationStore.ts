import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface GamificationState {
    points: number;
    transactions: { id: string; amount: number; reason: string; date: string }[];
    addPoints: (amount: number, reason: string) => void;
    getLevel: () => { name: string; icon: string; nextAt: number | null; color: string };
}

export const useGamificationStore = create<GamificationState>()(
    persist(
        (set, get) => ({
            points: 0,
            transactions: [],
            addPoints: (amount, reason) =>
                set((state) => ({
                    points: state.points + amount,
                    transactions: [
                        { id: Math.random().toString(36).substring(2, 9), amount, reason, date: new Date().toISOString() },
                        ...(state.transactions || []),
                    ].slice(0, 50), // keep history limited
                })),
            getLevel: () => {
                const p = get().points;
                if (p < 500) return { name: 'Bronze', icon: '🥉', nextAt: 500, color: 'text-amber-600 bg-amber-50 border-amber-200' };
                if (p < 2000) return { name: 'Silver', icon: '🥈', nextAt: 2000, color: 'text-slate-500 bg-slate-50 border-slate-200' };
                if (p < 5000) return { name: 'Gold', icon: '🥇', nextAt: 5000, color: 'text-yellow-600 bg-yellow-50 border-yellow-300' };
                return { name: 'Platinum', icon: '💎', nextAt: null, color: 'text-indigo-600 bg-indigo-50 border-indigo-200' };
            },
        }),
        {
            name: 'suvidha-gamification',
        }
    )
);
