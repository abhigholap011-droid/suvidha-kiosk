import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuthStore } from '../stores/authStore';
import { useTranslation } from 'react-i18next';
import {
    Zap, Droplet, Flame, Home, Trash2, FileCheck,
    Bell, ChevronRight, AlertTriangle, Globe,
    TrendingUp, CheckCircle2, Clock, ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import AdvancedChat from '../components/AdvancedChat';
import CommandCenter from '../components/CommandCenter';
// import LiveStats from '../components/LiveStats';
// import CommunityHeatmap from '../components/CommunityHeatmap';
import { useGamificationStore } from '../stores/gamificationStore';

/* ─── DATA ───────────────────────────────────────────────────── */
const LANGUAGES = [
    { code: 'en', label: 'English', native: 'English' },
    { code: 'hi', label: 'Hindi', native: 'हिन्दी' },
    { code: 'mr', label: 'Marathi', native: 'मराठी' },
    { code: 'gu', label: 'Gujarati', native: 'ગુજરાતી' },
    { code: 'ta', label: 'Tamil', native: 'தமிழ்' },
    { code: 'te', label: 'Telugu', native: 'తెలుగు' },
];

const SERVICES = [
    { id: 'electricity', nameKey: 'services.electricity.name', img: '/svc-electricity.png', accent: '#FF9500', lightBg: '#FFF7EC', amount: 1911, dueIn: 5, icon: Zap },
    { id: 'water', nameKey: 'services.water.name', img: '/svc-water.png', accent: '#0A84FF', lightBg: '#EFF6FF', amount: 0, dueIn: null, icon: Droplet },
    { id: 'gas', nameKey: 'services.gas.name', img: '/svc-gas.png', accent: '#FF3B30', lightBg: '#FFF1F0', amount: 1220, dueIn: 7, icon: Flame },
    { id: 'property', nameKey: 'services.property.name', img: '/svc-property.png', accent: '#1C3F7A', lightBg: '#EEF2F8', amount: 4080, dueIn: 14, icon: Home },
    { id: 'waste', nameKey: 'services.waste.name', img: '/svc-waste.png', accent: '#30A64A', lightBg: '#EDFBF1', amount: 0, dueIn: null, icon: Trash2 },
    { id: 'certificates', nameKey: 'services.certificates.name', img: '/svc-certificates.png', accent: '#5856D6', lightBg: '#F4F3FF', amount: 0, dueIn: null, icon: FileCheck },
];

/* ─── COMPONENT ─────────────────────────────────────────────── */
export const DashboardScreen: React.FC = () => {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const citizen = useAuthStore(state => state.citizen);
    const [showLangPicker, setShowLangPicker] = useState(false);
    const [announcementIdx, setAnnouncementIdx] = useState(0);
    const { points, getLevel } = useGamificationStore();
    const level = getLevel();

    // Only fetch news on mount
    useEffect(() => {
        // Placeholder for news fetching logic
    }, []);

    const hour = new Date().getHours();
    const greeting = hour < 12 ? t('dashboard.good_morning') : hour < 17 ? t('dashboard.good_afternoon') : t('dashboard.good_evening');

    const dueBills = SERVICES.filter(s => s.amount > 0);
    const totalDue = dueBills.reduce((a, s) => a + s.amount, 0);

    const handleLangChange = (code: string) => {
        i18n.changeLanguage(code);
        setShowLangPicker(false);
    };

    const ANNOUNCEMENTS = [
        { type: 'warning', icon: AlertTriangle, text: t('dashboard.announcement_power'), color: 'bg-amber-50 border-amber-300 text-amber-800' },
        { type: 'info', icon: CheckCircle2, text: t('dashboard.announcement_tax'), color: 'bg-blue-50 border-blue-300 text-blue-800' },
        { type: 'info', icon: Clock, text: t('dashboard.announcement_water'), color: 'bg-cyan-50 border-cyan-300 text-cyan-800' },
    ];

    const ACTIVITY = [
        { labelKey: 'dashboard.electricity_bill_paid', amount: '₹1,840', date: 'Jan 28', type: 'success', icon: Zap, color: 'text-saffron-500 bg-gradient-to-br from-saffron-50 to-saffron-100 border border-saffron-200/50' },
        { labelKey: 'dashboard.gas_cylinder_booked', amount: '₹980', date: 'Jan 15', type: 'success', icon: Flame, color: 'text-red-500 bg-gradient-to-br from-red-50 to-red-100 border border-red-200/50' },
        { labelKey: 'dashboard.water_bill_paid', amount: '₹380', date: 'Jan 10', type: 'success', icon: Droplet, color: 'text-blue-500 bg-gradient-to-br from-blue-50 to-blue-100 border border-blue-200/50' },
        { labelKey: 'dashboard.property_tax_pending', amount: '₹4,080', date: t('dashboard.due_soon'), type: 'warning', icon: Home, color: 'text-navy-600 bg-gradient-to-br from-navy-50 to-navy-100 border border-navy-200/50' },
    ];

    const EMERGENCY = [
        { e: '⚡', labelKey: 'dashboard.power_outage', num: '1912' },
        { e: '💧', labelKey: 'dashboard.water_emergency', num: '1916' },
        { e: '🔥', labelKey: 'dashboard.gas_leakage', num: '1906' },
        { e: '🚑', labelKey: 'dashboard.ambulance', num: '108' },
        { e: '🚒', labelKey: 'dashboard.fire_brigade', num: '101' },
    ];

    return (
        <div className="min-h-screen bg-slate-50">

            {/* ── HERO HEADER ─────────────────────────────────── */}
            <div className="relative overflow-hidden" style={{ minHeight: 260 }}>
                <img src="/hero-city.png" alt="City" className="absolute inset-0 w-full h-full object-cover" style={{ filter: 'brightness(0.45)' }} onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }} />
                <div className="absolute inset-0 bg-gradient-to-b from-navy-900/70 via-navy-900/50 to-slate-50" />
                <div className="relative z-10 max-w-7xl mx-auto px-8 pt-8 pb-16">
                    <div className="flex items-start justify-between">
                        <div>
                            <p className="text-white/80 text-lg font-medium mb-1">{greeting} 🙏</p>
                            <div className="flex items-center gap-4">
                                <h1 className="text-5xl font-display font-bold text-white drop-shadow-lg">{citizen?.fullName || t('common.citizen')}</h1>
                                <div className={`flex items-center gap-2 px-4 py-1.5 rounded-full shadow-lg ${level.color}`}>
                                    <span className="text-2xl drop-shadow-sm">{level.icon}</span>
                                    <div className="flex flex-col">
                                        <span className="text-[10px] uppercase font-bold tracking-widest opacity-80 leading-none">{level.name} Level</span>
                                        <span className="font-black text-sm leading-tight">{points} Points</span>
                                    </div>
                                </div>
                            </div>
                            <p className="text-white/60 text-base mt-2">{t('dashboard.what_to_do')}</p>
                        </div>
                        <div className="flex items-center gap-3">
                            <div className="relative">
                                <button onClick={() => setShowLangPicker(v => !v)} className="flex items-center gap-2 bg-white/20 backdrop-blur border border-white/30 text-white px-4 py-2.5 rounded-xl font-semibold hover:bg-white/30 transition-all">
                                    <Globe size={18} /><span>{LANGUAGES.find(l => l.code === i18n.language)?.native || 'English'}</span><ChevronRight size={14} className={`transition-transform ${showLangPicker ? 'rotate-90' : ''}`} />
                                </button>
                                <AnimatePresence>
                                    {showLangPicker && (
                                        <motion.div initial={{ opacity: 0, y: -8, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -8, scale: 0.95 }} className="absolute right-0 top-14 w-56 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50">
                                            <div className="p-2">
                                                <p className="text-xs font-bold text-gray-400 px-3 py-1 uppercase tracking-wider">{t('dashboard.select_language')}</p>
                                                {LANGUAGES.map(l => (<button key={l.code} onClick={() => handleLangChange(l.code)} className={`w-full flex items-center justify-between px-4 py-3 rounded-xl text-left transition-colors ${i18n.language === l.code ? 'bg-navy-700 text-white' : 'hover:bg-gray-50 text-navy-900'}`}><span className="font-semibold">{l.native}</span><span className="text-sm opacity-60">{l.label}</span></button>))}
                                            </div>
                                        </motion.div>
                                    )}
                                </AnimatePresence>
                            </div>
                            <button className="relative bg-white/20 backdrop-blur border border-white/30 text-white p-3 rounded-xl hover:bg-white/30 transition-all"><Bell size={22} /><span className="absolute top-2 right-2 w-2.5 h-2.5 bg-red-400 rounded-full ring-2 ring-white" /></button>
                            <button onClick={() => navigate('/profile')} className="w-12 h-12 rounded-xl bg-saffron-500 text-white flex items-center justify-center text-xl font-bold shadow-lg hover:bg-saffron-600 transition-colors">{(citizen?.fullName || 'C')[0].toUpperCase()}</button>
                        </div>
                    </div>
                    <div className={`mt-6 flex items-center gap-3 px-4 py-3 rounded-xl border ${ANNOUNCEMENTS[announcementIdx].color} max-w-2xl`}>
                        {React.createElement(ANNOUNCEMENTS[announcementIdx].icon, { size: 18, className: 'flex-shrink-0' })}
                        <p className="text-sm font-semibold flex-1">{ANNOUNCEMENTS[announcementIdx].text}</p>
                        <button onClick={() => setAnnouncementIdx((announcementIdx + 1) % ANNOUNCEMENTS.length)} className="opacity-60 hover:opacity-100 transition-opacity"><ChevronRight size={16} /></button>
                    </div>
                </div>

                {/* ── COMMUNITY PULSE MARQUEE ─────────────────────── */}
                <div className="bg-navy-900 border-t border-b border-navy-700 py-3 relative z-20 flex overflow-hidden">
                    <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-navy-900 to-transparent z-10 pointer-events-none" />
                    <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-navy-900 to-transparent z-10 pointer-events-none" />

                    <div className="flex items-center whitespace-nowrap px-8 text-saffron-400 font-bold uppercase tracking-wider text-sm animate-[marquee_20s_linear_infinite]">
                        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-saffron-500 animate-pulse" /> {t('dashboard.community_pulse', 'COMMUNITY PULSE')}: </span>
                        <span className="mx-6 text-white/80">{t('dashboard.active_complaints_water', '3 active complaints in Water')}</span>
                        <span className="flex items-center gap-2 text-red-400 bg-red-400/10 px-3 py-1 rounded-full"><AlertTriangle size={14} /> {t('dashboard.service_alert', 'Service Alert: Repair in progress in your sector.')}</span>
                        <span className="mx-6 text-white/80">{t('dashboard.road_repair', 'Road repair on MG Road')}</span>
                        <span className="mx-6 text-white/80">{t('dashboard.vaccination_drive', 'Vaccination drive at Civic Hospital')}</span>
                        {/* duplicate for seamless loop */}
                        <span className="mx-6 text-saffron-400/30">|</span>
                        <span className="flex items-center gap-2"><div className="w-2 h-2 rounded-full bg-saffron-500 animate-pulse" /> {t('dashboard.community_pulse', 'COMMUNITY PULSE')}: </span>
                        <span className="mx-6 text-white/80">{t('dashboard.active_complaints_water', '3 active complaints in Water')}</span>
                        <span className="flex items-center gap-2 text-red-400 bg-red-400/10 px-3 py-1 rounded-full"><AlertTriangle size={14} /> {t('dashboard.service_alert', 'Service Alert: Repair in progress in your sector.')}</span>
                    </div>
                </div>
            </div>

            {/* ── MAIN CONTENT ─────────────────────────────────── */}
            <div className="max-w-7xl mx-auto px-8 -mt-2 pb-16 space-y-10">

                {/* Total Dues */}
                {totalDue > 0 && (
                    <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-r from-navy-800 to-navy-700 rounded-3xl p-7 text-white flex items-center justify-between shadow-xl border border-navy-600">
                        <div><p className="text-white/60 text-base mb-1">{t('dashboard.total_dues')}</p><p className="text-5xl font-display font-bold">₹{totalDue.toLocaleString()}</p><p className="text-white/60 text-sm mt-2">{t('dashboard.services_pending', { count: dueBills.length })}</p></div>
                        <div className="flex flex-col gap-3">
                            <button onClick={() => navigate('/services/electricity')} className="bg-saffron-500 hover:bg-saffron-400 text-white px-8 py-4 rounded-2xl font-bold text-lg transition-colors flex items-center gap-2 shadow-lg">{t('dashboard.pay_all')} <ArrowRight size={20} /></button>
                            <button onClick={() => navigate('/track')} className="border border-white/30 hover:bg-white/10 text-white px-6 py-3 rounded-2xl font-medium text-base transition-colors flex items-center gap-2"><TrendingUp size={18} /> {t('dashboard.track_apps')}</button>
                        </div>
                    </motion.div>
                )}

                {/* LIVE STATS BENTO GRID */}
                {/* <LiveStats /> */}

                {/* Service Cards Grid */}
                <section>
                    <div className="flex items-center justify-between mb-6">
                        <div><h2 className="text-3xl font-bold text-navy-900">{t('dashboard.all_services')}</h2></div>
                        <button onClick={() => navigate('/services')} className="flex items-center gap-2 text-navy-700 font-bold border-2 border-navy-200 px-5 py-2.5 rounded-xl hover:bg-navy-50 transition-colors">{t('dashboard.view_all')} <ArrowRight size={16} /></button>
                    </div>
                    <div className="grid grid-cols-3 gap-6">
                        {SERVICES.map((service, idx) => {
                            const Icon = service.icon;
                            return (
                                <motion.button key={service.id} onClick={() => navigate(`/services/${service.id}`)} initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.07 }} whileHover={{ y: -8, boxShadow: `0 20px 40px ${service.accent}30` } as any} whileTap={{ scale: 0.97 }} className="group relative bg-white rounded-[28px] overflow-hidden shadow-lg border border-gray-100 hover:border-transparent text-left transition-all">
                                    <div className="relative h-40 overflow-hidden">
                                        <img src={service.img} alt={t(service.nameKey)} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500" onError={e => { const el = e.target as HTMLImageElement; el.style.display = 'none'; el.parentElement!.style.backgroundColor = service.lightBg; }} />
                                        <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                                        <div className="absolute top-3 right-3 bg-white/90 backdrop-blur rounded-xl p-2"><Icon size={22} style={{ color: service.accent }} /></div>
                                        {service.amount > 0 && <div className="absolute bottom-3 left-3 bg-red-500 text-white text-xs font-bold px-3 py-1 rounded-full">₹{service.amount.toLocaleString()} {t('common.due')}</div>}
                                        {service.amount === 0 && <div className="absolute bottom-3 left-3 bg-green-500 text-white text-xs font-bold px-3 py-1 rounded-full">✓ {t('dashboard.all_clear')}</div>}
                                    </div>
                                    <div className="p-5">
                                        <h3 className="text-xl font-bold text-gray-900 group-hover:text-navy-700 transition-colors">{t(service.nameKey)}</h3>
                                        {service.dueIn && (<div className="mt-3 flex items-center justify-between"><span className="text-xs text-red-500 font-semibold bg-red-50 px-3 py-1 rounded-full">{t('dashboard.due_in', { days: service.dueIn })}</span><span className="text-sm font-bold" style={{ color: service.accent }}>{t('dashboard.pay_now')} →</span></div>)}
                                    </div>
                                    <div className="absolute bottom-0 left-0 right-0 h-1 rounded-b-[28px] transition-all group-hover:h-1.5" style={{ backgroundColor: service.accent }} />
                                </motion.button>
                            );
                        })}
                    </div>
                </section>

                {/* Hyper-Local Heatmap */}
                {/* <section>
                    <CommunityHeatmap />
                </section> */}

                {/* Bottom Row: Recent + Emergency */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                    {/* Recent Activity */}
                    <div className="lg:col-span-2 relative bg-white/80 backdrop-blur-xl rounded-[2rem] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] border border-white/50 overflow-hidden group">
                        <div className="absolute top-0 right-0 w-64 h-64 bg-gradient-to-br from-blue-50/50 to-purple-50/50 rounded-full blur-[80px] -z-10 group-hover:scale-110 transition-transform duration-1000" />
                        <div className="p-8 border-b border-gray-100/50 flex justify-between items-center bg-white/40"><div><h3 className="text-2xl font-black text-navy-900 tracking-tight">{t('dashboard.recent_activity')}</h3></div></div>
                        <div className="divide-y divide-gray-100/50">
                            {ACTIVITY.map((item, idx) => {
                                const Icon = item.icon;
                                return (
                                    <motion.div key={idx} whileHover={{ x: 4, backgroundColor: 'rgba(255,255,255,0.8)' }} className="flex items-center gap-5 px-8 py-5 transition-all cursor-default">
                                        <div className={`p-3.5 rounded-2xl shadow-sm ${item.color}`}><Icon size={22} className="drop-shadow-sm" /></div>
                                        <div className="flex-1"><p className="font-bold text-navy-900 text-lg">{t(item.labelKey)}</p><p className="text-sm font-medium text-gray-400 flex items-center gap-1.5 mt-0.5"><Clock size={12} /> {item.date}</p></div>
                                        <div className="flex items-center gap-4">
                                            <span className={`font-black text-xl tracking-tight ${item.type === 'warning' ? 'text-red-500' : 'text-green-600'}`}>{item.amount}</span>
                                            {item.type === 'warning' && (<button onClick={() => navigate('/services/property')} className="bg-red-500 hover:bg-red-600 text-white text-sm font-bold px-5 py-2.5 rounded-xl transition-colors shadow-lg shadow-red-500/30">{t('dashboard.pay_now')}</button>)}
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </div>
                    </div>

                    {/* Right column */}
                    <div className="space-y-6 lg:space-y-8">
                        {/* Emergency */}
                        <div className="relative overflow-hidden bg-gradient-to-br from-red-500 via-red-600 to-rose-700 rounded-[2rem] p-7 text-white shadow-[0_20px_40px_-15px_rgba(220,38,38,0.4)] border border-red-400/30 group">
                            <div className="absolute inset-0 opacity-[0.05] pointer-events-none" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000 0, #000 2px, transparent 2px, transparent 8px)', backgroundSize: '11px 11px' }} />
                            <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/20 blur-3xl rounded-full group-hover:bg-white/30 transition-colors" />
                            <div className="flex items-center gap-3 mb-5 relative z-10"><div className="p-2 bg-white/10 rounded-xl backdrop-blur-sm border border-white/20"><AlertTriangle size={24} className="text-red-100" /></div><div><h3 className="text-xl font-black tracking-tight">{t('dashboard.emergency')}</h3><p className="text-red-100 text-xs font-medium uppercase tracking-wider">{t('dashboard.fast_response')}</p></div></div>
                            <div className="space-y-3 relative z-10">
                                {EMERGENCY.map(({ e, labelKey, num }) => (
                                    <div key={labelKey} className="flex items-center justify-between bg-black/10 hover:bg-black/20 backdrop-blur-md rounded-2xl px-4 py-3 border border-white/10 transition-colors"><div className="flex items-center gap-3 text-sm"><span className="text-xl drop-shadow-md">{e}</span><span className="text-white font-medium">{t(labelKey)}</span></div><span className="font-mono font-black text-white text-lg tracking-widest bg-white/10 px-3 py-1 rounded-lg border border-white/5">{num}</span></div>
                                ))}
                            </div>
                        </div>

                        {/* Quick Actions */}
                        <div className="relative bg-white/90 backdrop-blur-xl rounded-[2rem] shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] border border-white p-7 overflow-hidden group">
                            <div className="absolute -top-10 -right-10 w-32 h-32 bg-blue-50/50 blur-2xl rounded-full" />
                            <div className="relative z-10">
                                <h3 className="font-black text-navy-900 text-xl tracking-tight mb-5">{t('dashboard.quick_actions')}</h3>
                                <div className="space-y-3">
                                    {[
                                        { labelKey: 'dashboard.track_apps', subKey: 'dashboard.application_status', path: '/track', icon: TrendingUp, color: 'text-blue-500 bg-blue-50 border-blue-100' },
                                        { labelKey: 'dashboard.help_support', subKey: 'dashboard.support', path: '/help', icon: CheckCircle2, color: 'text-green-500 bg-green-50 border-green-100' },
                                        { labelKey: 'dashboard.view_profile', subKey: 'dashboard.profile', path: '/profile', icon: Globe, color: 'text-purple-500 bg-purple-50 border-purple-100' },
                                    ].map(({ labelKey, subKey, path, icon: Icon, color }) => (
                                        <motion.button key={path} onClick={() => navigate(path)} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }} className="w-full flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-navy-100 hover:shadow-md bg-white transition-all text-left">
                                            <div className={`p-2.5 rounded-xl border ${color}`}><Icon size={20} /></div>
                                            <div className="flex-1"><p className="font-bold text-navy-900 text-base">{t(labelKey)}</p><p className="text-xs font-semibold text-gray-400 mt-0.5">{t(subKey)}</p></div>
                                            <ChevronRight size={18} className="text-gray-300 mr-1" />
                                        </motion.button>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <CommandCenter />
            <AdvancedChat />
        </div>
    );
};
