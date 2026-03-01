import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import axios from 'axios';

const API = axios.create({ baseURL: import.meta.env.VITE_API_BASE_URL || import.meta.env.VITE_API_URL || 'http://localhost:3000/api' });

// Attach JWT to every request automatically
API.interceptors.request.use(cfg => {
    const token = useAuthStore.getState().accessToken;
    if (token) cfg.headers.Authorization = `Bearer ${token}`;
    return cfg;
});

export interface Citizen {
    id: string;
    fullName: string;
    fullNameHindi?: string;
    mobile?: string;
    aadhaarLast4?: string;
    panNumber?: string;
    preferredLanguage: string;
    profilePhoto?: string;
    isProfileComplete?: boolean;
    city?: string;
    ward?: string;
    kycLevel?: number;
}

interface AuthStore {
    citizen: Citizen | null;
    accessToken: string | null;
    isAuthenticated: boolean;
    isGuest: boolean;
    isLoading: boolean;
    maskedMobile: string | null;
    isNewUser: boolean;
    loginMethod: 'MOBILE_OTP' | 'AADHAAR_OTP' | 'PAN' | 'GUEST' | null;
    lastError: string | null;

    // Mobile OTP
    sendOTP: (mobile: string) => Promise<boolean>;
    verifyOTP: (mobile: string, otp: string) => Promise<boolean>;

    // Aadhaar OTP
    sendAadhaarOTP: (aadhaar: string, mobile?: string) => Promise<boolean>;
    verifyAadhaarOTP: (aadhaar: string, otp: string, mobile?: string) => Promise<boolean>;

    // PAN
    loginWithPAN: (pan: string, dob: string) => Promise<boolean>;

    // Profile
    completeProfile: (data: Record<string, any>) => Promise<boolean>;

    // Guest
    loginAsGuest: (mobile?: string) => Promise<void>;

    // Legacy compat
    loginWithOTP: (aadhaar: string, otp: string) => Promise<void>;
    loginBiometric: (data: string) => Promise<void>;

    // Session
    logout: () => void;
    refreshProfile: () => Promise<void>;
}

export const useAuthStore = create<AuthStore>()(
    persist(
        (set, get) => ({
            citizen: null,
            accessToken: null,
            isAuthenticated: false,
            isGuest: false,
            isLoading: false,
            maskedMobile: null,
            isNewUser: false,
            loginMethod: null,
            lastError: null,

            // ── SEND OTP ────────────────────────────────────────
            sendOTP: async (mobile) => {
                set({ isLoading: true, lastError: null });
                try {
                    const r = await API.post('/auth/otp/send', { mobile });
                    set({
                        maskedMobile: r.data.maskedMobile,
                        isLoading: false,
                        loginMethod: 'MOBILE_OTP',
                    });
                    return true;
                } catch (e: any) {
                    const msg = e.response?.data?.error || 'Failed to send OTP. Check your connection.';
                    set({ isLoading: false, lastError: msg });
                    return false;
                }
            },

            // ── VERIFY OTP ──────────────────────────────────────
            verifyOTP: async (mobile, otp) => {
                set({ isLoading: true, lastError: null });
                try {
                    const r = await API.post('/auth/otp/verify', { mobile, otp });
                    API.defaults.headers.common['Authorization'] = `Bearer ${r.data.accessToken}`;
                    set({
                        citizen: r.data.citizen,
                        accessToken: r.data.accessToken,
                        isAuthenticated: true,
                        isNewUser: r.data.isNewUser || false,
                        isLoading: false,
                        isGuest: false,
                        loginMethod: 'MOBILE_OTP',
                    });
                    return true;
                } catch (e: any) {
                    const msg = e.response?.data?.error || 'Invalid OTP. Please try again.';
                    set({ isLoading: false, lastError: msg });
                    return false;
                }
            },

            // ── AADHAAR OTP ─────────────────────────────────────
            sendAadhaarOTP: async (aadhaar, mobile) => {
                set({ isLoading: true, lastError: null });
                try {
                    const r = await API.post('/auth/aadhaar/send-otp', { aadhaarNumber: aadhaar, mobile });
                    set({ maskedMobile: r.data.maskedMobile, isLoading: false, loginMethod: 'AADHAAR_OTP' });
                    return true;
                } catch (e: any) {
                    set({ isLoading: false, lastError: e.response?.data?.error || 'Failed to send Aadhaar OTP.' });
                    return false;
                }
            },

            verifyAadhaarOTP: async (aadhaar, otp, mobile) => {
                set({ isLoading: true, lastError: null });
                try {
                    const r = await API.post('/auth/aadhaar/verify-otp', { aadhaarNumber: aadhaar, otp, mobile });
                    API.defaults.headers.common['Authorization'] = `Bearer ${r.data.accessToken}`;
                    set({
                        citizen: r.data.citizen,
                        accessToken: r.data.accessToken,
                        isAuthenticated: true,
                        isNewUser: r.data.isNewUser || false,
                        isLoading: false,
                        loginMethod: 'AADHAAR_OTP',
                    });
                    return true;
                } catch (e: any) {
                    set({ isLoading: false, lastError: e.response?.data?.error || 'Invalid OTP.' });
                    return false;
                }
            },

            // ── PAN ─────────────────────────────────────────────
            loginWithPAN: async (pan, dob) => {
                set({ isLoading: true, lastError: null });
                try {
                    const r = await API.post('/auth/pan/verify', { panNumber: pan, dateOfBirth: dob });
                    API.defaults.headers.common['Authorization'] = `Bearer ${r.data.accessToken}`;
                    set({
                        citizen: r.data.citizen,
                        accessToken: r.data.accessToken,
                        isAuthenticated: true,
                        isNewUser: r.data.isNewUser || false,
                        isLoading: false,
                        loginMethod: 'PAN',
                    });
                    return true;
                } catch (e: any) {
                    set({ isLoading: false, lastError: e.response?.data?.error || 'PAN verification failed.' });
                    return false;
                }
            },

            // ── COMPLETE PROFILE ─────────────────────────────────
            completeProfile: async (data) => {
                set({ isLoading: true, lastError: null });
                try {
                    const r = await API.post('/auth/profile/complete', data);
                    set(s => ({ citizen: { ...s.citizen!, ...r.data.citizen }, isLoading: false }));
                    return true;
                } catch (e: any) {
                    set({ isLoading: false, lastError: e.response?.data?.error || 'Failed to save profile.' });
                    return false;
                }
            },

            // ── GUEST ────────────────────────────────────────────
            loginAsGuest: async (_mobile) => {
                set({
                    citizen: null,
                    accessToken: null,
                    isAuthenticated: false,
                    isGuest: true,
                    loginMethod: 'GUEST',
                });
            },

            // ── LEGACY COMPAT ────────────────────────────────────
            loginWithOTP: async (_aadhaar, _otp) => {
                // Try real API first, fall back to mock for backward compat
                const mobile = '9876543210';
                const ok = await get().verifyOTP(mobile, _otp);
                if (!ok) {
                    // Absolute fallback for demo
                    set({
                        citizen: { id: 'demo-c-001', fullName: 'Ramesh Kumar Sharma', fullNameHindi: 'रमेश कुमार शर्मा', mobile, preferredLanguage: 'hi' },
                        accessToken: 'mock-token',
                        isAuthenticated: true,
                        loginMethod: 'MOBILE_OTP',
                    });
                }
            },

            loginBiometric: async () => {
                set({
                    citizen: { id: 'bio-c-001', fullName: 'Verified Citizen', mobile: '9876543210', preferredLanguage: 'hi' },
                    accessToken: 'biometric-token',
                    isAuthenticated: true,
                    loginMethod: 'MOBILE_OTP',
                });
            },

            // ── LOGOUT ───────────────────────────────────────────
            logout: () => {
                delete API.defaults.headers.common['Authorization'];
                set({
                    citizen: null, accessToken: null,
                    isAuthenticated: false, isGuest: false,
                    loginMethod: null, maskedMobile: null,
                    isNewUser: false, lastError: null,
                });
            },

            // ── REFRESH PROFILE ──────────────────────────────────
            refreshProfile: async () => {
                try {
                    const r = await API.get('/auth/profile');
                    set({ citizen: r.data.citizen });
                } catch { /* silent — token may have expired */ }
            },
        }),
        {
            name: 'suvidha-auth-v3',
            storage: createJSONStorage(() => sessionStorage),
            partialize: state => ({
                citizen: state.citizen,
                accessToken: state.accessToken,
                isAuthenticated: state.isAuthenticated,
                isGuest: state.isGuest,
                loginMethod: state.loginMethod,
            }),
        }
    )
);
