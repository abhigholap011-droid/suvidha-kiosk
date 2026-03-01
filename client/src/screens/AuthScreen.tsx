import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Phone, Shield, Lock, RefreshCcw, CheckCircle2, ArrowRight } from 'lucide-react';
import { useAuthStore } from '../stores/authStore';
import { useGamificationStore } from '../stores/gamificationStore';
import { auth } from '../firebase';
import { RecaptchaVerifier, signInWithPhoneNumber, ConfirmationResult } from 'firebase/auth';
import { useTranslation } from 'react-i18next';

type Step = 'PHONE' | 'OTP' | 'SUCCESS';
const DEMO_OTP = '123456';

const OTPInput: React.FC<{ values: string[]; onChange: (v: string[]) => void }> = ({ values, onChange }) => {
    const refs = useRef<(HTMLInputElement | null)[]>([]);
    const handle = (i: number, raw: string) => {
        const digit = raw.replace(/\D/g, '').slice(-1);
        const next = [...values]; next[i] = digit; onChange(next);
        if (digit && i < 5) refs.current[i + 1]?.focus();
    };
    const handleKey = (i: number, e: React.KeyboardEvent) => {
        if (e.key === 'Backspace' && !values[i] && i > 0) refs.current[i - 1]?.focus();
    };
    return (
        <div className="flex gap-2 sm:gap-3 justify-center">
            {values.map((v, i) => (
                <input key={i} ref={el => { refs.current[i] = el; }} type="tel" inputMode="numeric" maxLength={1} value={v}
                    onChange={e => handle(i, e.target.value)} onKeyDown={e => handleKey(i, e)} onFocus={e => e.target.select()}
                    className={`w-10 sm:w-12 h-12 sm:h-14 text-center text-xl sm:text-2xl font-bold font-mono rounded-xl sm:rounded-2xl border-2 outline-none transition-all duration-300 bg-white text-navy-900 shadow-sm ${v ? 'border-orange-500 scale-105 bg-orange-50/50 shadow-orange-500/20' : 'border-gray-200 focus:border-navy-500 focus:bg-navy-50/50 hover:border-gray-300'}`} />
            ))}
        </div>
    );
};

export const AuthScreen: React.FC = () => {
    const navigate = useNavigate();
    const loginWithOTP = useAuthStore(state => state.loginWithOTP);
    const addPoints = useGamificationStore(state => state.addPoints);
    const { t } = useTranslation();
    const [step, setStep] = useState<Step>('PHONE');
    const [phone, setPhone] = useState('');
    const [otp, setOtp] = useState(['', '', '', '', '', '']);
    const [timer, setTimer] = useState(60);
    const [errors, setErrors] = useState<Record<string, string>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [maskedPhone, setMaskedPhone] = useState('');
    const [confirmResult, setConfirmResult] = useState<ConfirmationResult | null>(null);
    const [isFirebaseMode, setIsFirebaseMode] = useState(true);
    const recaptchaRef = useRef<RecaptchaVerifier | null>(null);
    const recaptchaInitialized = useRef(false);

    const setupRecaptcha = useCallback(() => {
        if (recaptchaInitialized.current || recaptchaRef.current) return;
        const container = document.getElementById('recaptcha-container');
        if (!container) return;
        container.innerHTML = '';
        try {
            recaptchaRef.current = new RecaptchaVerifier(auth, 'recaptcha-container', {
                size: 'invisible',
                callback: () => { },
                'expired-callback': () => { recaptchaRef.current = null; recaptchaInitialized.current = false; },
            });
            recaptchaInitialized.current = true;
        } catch (err) { console.warn('reCAPTCHA setup failed:', err); }
    }, []);

    useEffect(() => {
        const timeout = setTimeout(() => setupRecaptcha(), 500);
        return () => { clearTimeout(timeout); if (recaptchaRef.current) { try { recaptchaRef.current.clear(); } catch { } recaptchaRef.current = null; recaptchaInitialized.current = false; } };
    }, [setupRecaptcha]);

    useEffect(() => {
        if (step !== 'OTP') return;
        setTimer(60);
        const id = setInterval(() => setTimer(t => t > 0 ? t - 1 : 0), 1000);
        return () => clearInterval(id);
    }, [step]);

    const sendOTP = async () => {
        const digits = phone.replace(/\D/g, '');
        if (digits.length < 10) { setErrors({ phone: t('auth.invalid_number') }); return; }
        setIsLoading(true); setErrors({});
        try {
            if (!recaptchaRef.current) { recaptchaInitialized.current = false; const c = document.getElementById('recaptcha-container'); if (c) c.innerHTML = ''; setupRecaptcha(); }
            if (!recaptchaRef.current) throw new Error('reCAPTCHA not ready');
            const fullNumber = `+91${digits.slice(-10)}`;
            const result = await signInWithPhoneNumber(auth, fullNumber, recaptchaRef.current);
            setConfirmResult(result); setMaskedPhone(`${digits.slice(0, 2)}****${digits.slice(-4)}`); setIsFirebaseMode(true); setStep('OTP');
        } catch {
            setIsFirebaseMode(false); setMaskedPhone(`${digits.slice(0, 2)}****${digits.slice(-4)}`); setOtp(['1', '2', '3', '4', '5', '6']); setStep('OTP');
        }
        setIsLoading(false);
    };

    const verifyOTP = async () => {
        const code = otp.join('');
        if (code.length < 6) { setErrors({ otp: t('auth.enter_all_digits') }); return; }
        setIsLoading(true); setErrors({});
        try {
            if (code === DEMO_OTP) {
                // Instantly bypass Firebase for the demo presentation
                await loginWithOTP('demo-user', code);
            } else if (isFirebaseMode && confirmResult) {
                const result = await confirmResult.confirm(code);
                await loginWithOTP(result.user.uid, code);
            } else {
                setErrors({ otp: t('auth.invalid_otp') });
                setIsLoading(false);
                return;
            }

            addPoints(100, 'Successful OTP Login');
            setStep('SUCCESS'); setTimeout(() => navigate('/dashboard'), 2000);
        } catch (err: any) {
            if (err.code === 'auth/invalid-verification-code') setErrors({ otp: t('auth.invalid_otp') });
            else if (err.code === 'auth/code-expired') setErrors({ otp: t('auth.otp_expired') });
            else setErrors({ otp: `${err.message || 'Unknown error'}` });
        }
        setIsLoading(false);
    };

    useEffect(() => { if (step === 'OTP' && otp.every(d => d !== '') && !isLoading) verifyOTP(); }, [otp]); // eslint-disable-line

    const resendOTP = async () => {
        setOtp(['', '', '', '', '', '']);
        if (recaptchaRef.current) { try { recaptchaRef.current.clear(); } catch { } recaptchaRef.current = null; recaptchaInitialized.current = false; }
        const c = document.getElementById('recaptcha-container'); if (c) c.innerHTML = '';
        setTimeout(() => { setupRecaptcha(); sendOTP(); }, 300);
    };

    return (
        <div className="min-h-screen flex bg-[#f8fafc]">
            <div id="recaptcha-container" />

            {/* LEFT — Hero */}
            <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden">
                <motion.img initial={{ scale: 1.05 }} animate={{ scale: 1 }} transition={{ duration: 1.5, ease: "easeOut" }} src="/assets/city-hero.jpg" alt="Smart City" className="absolute inset-0 w-full h-full object-cover" onError={e => { (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1477959858617-67f85cf4f1df?w=1200&auto=format'; }} />
                <div className="absolute inset-0 bg-gradient-to-br from-navy-950/95 via-navy-900/85 to-indigo-900/40 mix-blend-multiply" />
                <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-transparent to-navy-950/40" />
                <div className="absolute top-1/4 -left-1/4 w-[500px] h-[500px] bg-orange-500/20 blur-[120px] rounded-full pointer-events-none mix-blend-screen" />
                <div className="absolute bottom-1/4 -right-1/4 w-[400px] h-[400px] bg-blue-500/20 blur-[100px] rounded-full pointer-events-none mix-blend-screen" />
                {[...Array(12)].map((_, i) => (<motion.div key={i} className="absolute rounded-full shadow-[0_0_15px_rgba(255,255,255,0.8)]" style={{ width: `${3 + (i % 4)}px`, height: `${3 + (i % 4)}px`, background: i % 4 === 0 ? '#ff9900' : i % 4 === 1 ? '#ffffff' : '#138808', left: `${10 + (i * 7)}%`, top: `${15 + (i * 6)}%` }} animate={{ y: [-Math.random() * 20, Math.random() * 20], x: [-Math.random() * 10, Math.random() * 10], opacity: [0.2, 0.9, 0.2], scale: [1, 1.5, 1] }} transition={{ duration: 3 + Math.random() * 2, repeat: Infinity, ease: 'easeInOut' }} />))}
                <div className="absolute left-0 top-0 right-0 h-2 flex"><div className="flex-1 bg-orange-500" /><div className="flex-1 bg-white" /><div className="flex-1 bg-green-600" /></div>
                <div className="relative z-10 flex flex-col justify-between p-14 w-full h-full">
                    <motion.div initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.2 }} className="flex items-center gap-5">
                        <div className="w-16 h-16 rounded-2xl bg-white/10 backdrop-blur-md flex items-center justify-center text-4xl border border-white/20 shadow-xl shadow-black/20 relative overflow-hidden group"><div className="absolute inset-0 bg-gradient-to-tr from-white/0 via-white/20 to-white/0 translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />🏛️</div>
                        <div><h1 className="text-white text-4xl font-black tracking-wider drop-shadow-lg">सुविधा</h1><p className="text-blue-200 text-sm uppercase tracking-[0.2em] font-medium mt-1">SUVIDHA Civic Portal</p></div>
                    </motion.div>
                    <motion.div initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.4 }}>
                        <h2 className="text-white text-5xl font-black leading-[1.15] mb-4 drop-shadow-xl">Smart Services<br /><span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-white to-green-400">for Smart Citizens</span></h2>
                        <p className="text-blue-100/80 text-xl mb-12 font-medium tracking-wide">स्मार्ट सिटी · स्मार्ट जीवन</p>
                        <div className="grid grid-cols-3 gap-5">
                            {[{ value: '1.2M+', label: 'Citizens Served', emoji: '👥' }, { value: '12 Cr', label: 'Taxes Collected', emoji: '💰' }, { value: '24×7', label: 'High Availability', emoji: '⚡' }].map((s, i) => (
                                <motion.div key={s.label} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 + i * 0.1 }} className="bg-navy-900/40 backdrop-blur-xl border border-white/10 rounded-3xl p-6 text-center shadow-2xl hover:bg-navy-800/60 transition-colors">
                                    <div className="text-3xl mb-3">{s.emoji}</div><div className="text-white font-black text-2xl tracking-tight mb-1">{s.value}</div><div className="text-blue-200/70 text-xs font-semibold uppercase tracking-wider">{s.label}</div>
                                </motion.div>))}
                        </div>
                    </motion.div>
                    <div className="flex gap-4 items-center"><div className="h-px bg-white/20 flex-1" />{['🔒 256-bit SSL', '🇮🇳 IT Act Compliant', '✅ UIDAI Assured'].map((b, i) => (<motion.span key={b} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 + i * 0.1 }} className="text-white/60 text-xs font-medium bg-black/20 backdrop-blur-md border border-white/10 rounded-full px-4 py-2 shadow-inner">{b}</motion.span>))}</div>
                </div>
            </div>

            {/* RIGHT — Auth */}
            <div className="flex-1 bg-white flex flex-col items-center justify-center p-6 lg:p-12 relative overflow-hidden">
                <div className="absolute inset-0 opacity-[0.015] pointer-events-none" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, black 1px, transparent 0)', backgroundSize: '32px 32px' }} />
                <div className="w-full max-w-md relative z-10">
                    <motion.div initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="text-center mb-10">
                        <div className="lg:hidden w-16 h-16 mx-auto bg-gradient-to-br from-navy-800 to-navy-900 rounded-2xl flex items-center justify-center text-4xl mb-4 shadow-xl border border-navy-700">🏛️</div>
                        <h2 className="text-4xl font-black text-navy-900 tracking-tight">{t('auth.citizen_login')}</h2>
                        <p className="text-gray-500 font-medium mt-2 text-lg">{t('auth.welcome_portal')}</p>
                    </motion.div>

                    {step !== 'SUCCESS' && (
                        <div className="flex items-center justify-center mb-10 relative px-4">
                            <div className="absolute top-1/2 left-[20%] right-[20%] h-1 bg-gray-100 -z-10 rounded-full -translate-y-1/2" />
                            <div className="absolute top-1/2 left-[20%] h-1 bg-gradient-to-r from-orange-400 to-green-400 -z-10 rounded-full -translate-y-1/2 transition-all duration-500" style={{ width: step === 'PHONE' ? '0%' : '60%' }} />
                            <div className="flex items-center justify-between w-[60%] relative z-10">
                                {[{ key: 'PHONE', label: t('auth.mobile_number'), icon: Phone }, { key: 'OTP', label: 'OTP', icon: Lock }].map((s) => {
                                    const Icon = s.icon; const active = s.key === step; const done = (step === 'OTP' && s.key === 'PHONE');
                                    return (<div key={s.key} className="flex flex-col items-center gap-2">
                                        <motion.div animate={{ scale: active ? 1.1 : 1, backgroundColor: active ? '#1a365d' : done ? '#22c55e' : '#ffffff', color: active || done ? '#ffffff' : '#94a3b8', borderColor: active ? '#1a365d' : done ? '#22c55e' : '#e2e8f0' }} className="w-10 h-10 rounded-full border-2 flex items-center justify-center shadow-sm relative transition-colors duration-300">
                                            {done ? <CheckCircle2 size={18} /> : <Icon size={18} />}
                                            {active && <motion.div className="absolute inset-0 rounded-full border-2 border-navy-900" animate={{ scale: [1, 1.3], opacity: [1, 0] }} transition={{ repeat: Infinity, duration: 2 }} />}
                                        </motion.div>
                                        <span className={`text-[11px] font-bold uppercase tracking-wider ${active ? 'text-navy-900' : done ? 'text-green-600' : 'text-gray-400'}`}>{s.label}</span>
                                    </div>);
                                })}
                            </div>
                        </div>
                    )}

                    <div className="bg-white rounded-[2rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.1)] border border-gray-100/50 p-8 sm:p-10 relative overflow-hidden">
                        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-orange-400 via-yellow-400 to-green-500 opacity-80" />
                        <AnimatePresence mode="wait">

                            {step === 'PHONE' && (
                                <motion.div key="phone" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
                                    <div className="mb-8">
                                        <div className="w-16 h-16 bg-orange-50 rounded-[1.25rem] border border-orange-100 flex items-center justify-center mb-5 shadow-inner"><Phone size={28} className="text-orange-500" strokeWidth={2.5} /></div>
                                        <h3 className="text-2xl font-black text-navy-900 mb-2">{t('auth.mobile_number')}</h3>
                                        <p className="text-gray-500 font-medium">{t('auth.enter_phone')}</p>
                                    </div>
                                    <div className="space-y-6">
                                        <div>
                                            <label className="block text-sm font-bold text-navy-900 mb-2.5">{t('auth.phone_label')}</label>
                                            <div className="flex shadow-sm rounded-2xl transition-all duration-300 hover:shadow-md focus-within:shadow-md focus-within:ring-4 focus-within:ring-navy-100">
                                                <div className="flex items-center px-4 sm:px-5 bg-gray-50 border-2 border-r-0 border-gray-200 rounded-l-2xl text-gray-600 font-mono text-base font-medium">🇮🇳 +91</div>
                                                <input type="tel" inputMode="numeric" maxLength={10} value={phone} onChange={e => { setPhone(e.target.value.replace(/\D/g, '').slice(0, 10)); setErrors({}); }} onKeyDown={e => e.key === 'Enter' && sendOTP()} placeholder={t('auth.phone_placeholder')} autoFocus className={`flex-1 py-4 px-4 bg-white border-2 rounded-r-2xl outline-none text-navy-900 font-mono text-xl tracking-widest transition-colors ${errors.phone ? 'border-red-400 bg-red-50/30' : phone.length === 10 ? 'border-green-400 bg-green-50/10' : 'border-gray-200 focus:border-navy-500'}`} />
                                            </div>
                                            {errors.phone && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm mt-2 font-bold flex items-center gap-1.5"><Shield size={14} /> {errors.phone}</motion.p>}
                                            {phone.length === 10 && !errors.phone && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-green-600 text-sm mt-2 font-bold flex items-center gap-1.5"><CheckCircle2 size={14} /> {t('auth.valid_number')}</motion.p>}
                                        </div>
                                        <button onClick={sendOTP} disabled={isLoading} className="group relative w-full py-4 bg-navy-900 hover:bg-navy-800 text-white font-bold text-lg rounded-2xl transition-all shadow-[0_8px_30px_rgba(26,54,93,0.3)] hover:shadow-[0_8px_30px_rgba(26,54,93,0.5)] disabled:opacity-60 overflow-hidden flex items-center justify-center gap-3">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                                            {isLoading ? <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" /> : <>{t('auth.send_otp')} <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" /></>}
                                        </button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 'OTP' && (
                                <motion.div key="otp" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.3 }}>
                                    <div className="mb-6">
                                        <div className="w-16 h-16 bg-green-50 rounded-[1.25rem] border border-green-100 flex items-center justify-center mb-5 shadow-inner"><Lock size={28} className="text-green-500" strokeWidth={2.5} /></div>
                                        <h3 className="text-2xl font-black text-navy-900 mb-2">{t('auth.verify_otp')}</h3>
                                        <p className="text-gray-500 font-medium">{t('auth.otp_sent_to')} <span className="font-bold text-navy-800 bg-navy-50 px-2 py-0.5 rounded-md">{maskedPhone}</span></p>
                                    </div>

                                    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}
                                        className={`rounded-2xl p-4 flex items-center gap-4 mb-7 shadow-sm ${isFirebaseMode ? 'bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200/60' : 'bg-gradient-to-r from-orange-50 to-orange-100/50 border border-orange-200/60'}`}>
                                        <div className={`w-10 h-10 rounded-full flex flex-shrink-0 items-center justify-center text-xl shadow-inner border border-white ${isFirebaseMode ? 'bg-green-100' : 'bg-orange-100'}`}>
                                            {isFirebaseMode ? '📲' : '📟'}
                                        </div>
                                        <div className="flex-1">
                                            <p className={`font-bold text-sm ${isFirebaseMode ? 'text-green-800' : 'text-orange-900'}`}>
                                                {isFirebaseMode ? t('auth.real_sms_sent') : t('auth.demo_mode')}
                                            </p>
                                            <p className={`text-xs font-medium ${isFirebaseMode ? 'text-green-700/70' : 'text-orange-800/80'}`}>
                                                {isFirebaseMode ? t('auth.check_phone') : t('auth.demo_otp_info')}
                                            </p>
                                        </div>
                                        <span className="h-2 w-2 rounded-full bg-green-400 animate-pulse" />
                                    </motion.div>

                                    <div className="space-y-7">
                                        <div className="bg-navy-50/50 p-6 rounded-3xl border border-navy-100/50 relative overflow-hidden">
                                            <div className="absolute inset-0 bg-white/40 mix-blend-overlay" />
                                            <div className="relative z-10"><OTPInput values={otp} onChange={setOtp} /></div>
                                        </div>
                                        {errors.otp && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-red-500 text-sm font-bold text-center bg-red-50 py-2 rounded-lg">⚠️ {errors.otp}</motion.p>}
                                        <div className="flex items-center justify-between px-2">
                                            <button disabled={timer > 0 || isLoading} onClick={resendOTP} className={`flex items-center gap-2 text-sm font-bold transition-all ${timer > 0 ? 'text-gray-300 cursor-not-allowed' : 'text-blue-600 hover:text-blue-700 hover:bg-blue-50 px-3 py-1.5 -ml-3 rounded-lg'}`}>
                                                <RefreshCcw size={14} />{timer > 0 ? t('auth.resend_in', { seconds: timer }) : t('auth.resend_otp')}
                                            </button>
                                            <div className="relative w-10 h-10 flex items-center justify-center bg-gray-50 rounded-full border border-gray-100 shadow-inner">
                                                <svg className="absolute inset-0 w-full h-full -rotate-90 transform p-1" viewBox="0 0 48 48"><circle cx="24" cy="24" r="20" fill="none" stroke="#f1f5f9" strokeWidth="4" /><motion.circle cx="24" cy="24" r="20" fill="none" stroke={timer > 15 ? '#f97316' : '#ef4444'} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${2 * Math.PI * 20}`} strokeDashoffset={`${2 * Math.PI * 20 * (1 - timer / 60)}`} transition={{ duration: 1, ease: 'linear' }} /></svg>
                                                <span className="text-xs font-black text-navy-900 relative z-10">{timer}</span>
                                            </div>
                                        </div>
                                        <button onClick={verifyOTP} disabled={isLoading || otp.some(d => !d)} className="group relative w-full py-4 bg-green-600 hover:bg-green-500 text-white font-bold text-lg rounded-2xl transition-all shadow-[0_8px_30px_rgba(34,197,94,0.3)] hover:shadow-[0_8px_30px_rgba(34,197,94,0.5)] disabled:opacity-60 overflow-hidden flex items-center justify-center gap-3">
                                            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-700" />
                                            {isLoading ? <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" /> : <><Lock size={20} /> {t('auth.verify_login')}</>}
                                        </button>
                                        <button onClick={() => { setStep('PHONE'); setOtp(['', '', '', '', '', '']); }} className="w-full py-2 text-gray-400 hover:text-navy-900 text-sm font-semibold transition-colors flex items-center justify-center gap-2">← {t('auth.change_number')}</button>
                                    </div>
                                </motion.div>
                            )}

                            {step === 'SUCCESS' && (
                                <motion.div key="success" initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="text-center py-10">
                                    <div className="relative w-28 h-28 mx-auto mb-8"><motion.div className="absolute inset-0 bg-green-100 rounded-full" animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 2, repeat: Infinity }} /><div className="absolute inset-0 flex items-center justify-center z-10 bg-white rounded-full shadow-[0_10px_30px_rgba(34,197,94,0.2)] border-4 border-green-500"><CheckCircle2 size={48} className="text-green-500" strokeWidth={3} /></div></div>
                                    <h3 className="text-3xl font-black text-navy-900 mb-2 tracking-tight">{t('auth.access_granted')}</h3>
                                    <p className="text-gray-500 font-medium mb-10">{t('auth.phone_verified')}</p>
                                    <div className="w-48 mx-auto h-1.5 bg-gray-100 rounded-full overflow-hidden shadow-inner"><motion.div className="h-full bg-gradient-to-r from-orange-400 via-yellow-400 to-green-500 rounded-full" initial={{ width: '0%' }} animate={{ width: '100%' }} transition={{ duration: 2, ease: "easeInOut" }} /></div>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                    <p className="text-center text-gray-400 text-[11px] font-semibold tracking-wider uppercase mt-8">🔒 {t('auth.secured_by')}</p>
                </div>
            </div>
        </div>
    );
};
export default AuthScreen;
