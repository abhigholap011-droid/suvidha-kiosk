import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Search, ChevronRight, ArrowRight, Zap, Droplet, Flame,
    Home, Trash2, FileCheck, ShieldAlert, Map, Clock, Star, TrendingUp
} from 'lucide-react';

interface Service {
    id: string;
    name: string;
    nameHi: string;
    img: string;
    accent: string;
    bgGradient: string;
    icon: React.ElementType;
    category: 'utility' | 'civic';
    badge?: string;
    badgeColor?: string;
    description: string;
    stats: string;
    time: string;
    rating: number;
    available: boolean;
}

const SERVICES: Service[] = [
    {
        id: 'electricity', name: 'Electricity', nameHi: 'बिजली सेवाएं',
        img: '/svc-electricity.png', accent: '#FF9500',
        bgGradient: 'from-amber-400 to-orange-600',
        icon: Zap, category: 'utility', badge: 'Bill Due', badgeColor: 'bg-red-500',
        description: 'Pay bills, new connections, load modification & complaints',
        stats: '₹1,911 due', time: '< 2 min', rating: 4.8, available: true,
    },
    {
        id: 'water', name: 'Water & Sewage', nameHi: 'पानी एवं सीवेज',
        img: '/svc-water.png', accent: '#0A84FF',
        bgGradient: 'from-blue-400 to-cyan-600',
        icon: Droplet, category: 'utility',
        description: 'Bill payment, tanker booking, pipeline complaints & new connections',
        stats: 'No dues', time: '< 2 min', rating: 4.6, available: true,
    },
    {
        id: 'gas', name: 'Gas (PNG / LPG)', nameHi: 'गैस सेवाएं',
        img: '/svc-gas.png', accent: '#FF3B30',
        bgGradient: 'from-red-400 to-rose-600',
        icon: Flame, category: 'utility', badge: 'Emergency 1906', badgeColor: 'bg-red-700',
        description: 'LPG cylinder booking, PNG bill, leakage emergency & safety check',
        stats: '₹1,220 due', time: '< 3 min', rating: 4.7, available: true,
    },
    {
        id: 'property', name: 'Property Tax', nameHi: 'संपत्ति कर',
        img: '/svc-property.png', accent: '#1C3F7A',
        bgGradient: 'from-navy-500 to-navy-800',
        icon: Home, category: 'utility', badge: '15% Rebate!', badgeColor: 'bg-green-600',
        description: 'Pay property tax, view dues, get receipts & explore rebates',
        stats: '₹4,080 due', time: '< 3 min', rating: 4.5, available: true,
    },
    {
        id: 'waste', name: 'Waste Management', nameHi: 'कचरा प्रबंधन',
        img: '/svc-waste.png', accent: '#16A34A',
        bgGradient: 'from-green-400 to-emerald-600',
        icon: Trash2, category: 'civic',
        description: 'Garbage complaints, bulk pickup scheduling, illegal dumping reports',
        stats: 'No complaints', time: '< 5 min', rating: 4.4, available: true,
    },
    {
        id: 'certificates', name: 'Certificates', nameHi: 'प्रमाण पत्र',
        img: '/svc-certificates.png', accent: '#5856D6',
        bgGradient: 'from-violet-400 to-indigo-600',
        icon: FileCheck, category: 'civic', badge: 'Apply Online', badgeColor: 'bg-indigo-600',
        description: 'Birth, Death, Marriage certificates & Trade License applications',
        stats: '1 pending', time: '7–20 days', rating: 4.3, available: true,
    },
    {
        id: 'complaints', name: 'Grievance Portal', nameHi: 'शिकायत पोर्टल',
        img: '/svc-complaints.png', accent: '#DC2626',
        bgGradient: 'from-red-500 to-rose-700',
        icon: ShieldAlert, category: 'civic',
        description: 'Lodge complaints against civic services, track resolution status',
        stats: 'Open 24/7', time: '< 2 min', rating: 4.2, available: false,
    },
    {
        id: 'transport', name: 'Transport & Parking', nameHi: 'परिवहन',
        img: '/svc-transport.png', accent: '#4F46E5',
        bgGradient: 'from-indigo-400 to-violet-700',
        icon: Map, category: 'civic',
        description: 'Bus pass, parking permits, vehicle registration & traffic complaints',
        stats: 'Coming Soon', time: '< 5 min', rating: 4.0, available: false,
    },
];

const CATEGORIES = [
    { key: 'all', label: 'All Services' },
    { key: 'utility', label: 'Essential Utilities' },
    { key: 'civic', label: 'Civic Services' },
];

const StarRating: React.FC<{ rating: number }> = ({ rating }) => (
    <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map(i => (
            <Star key={i} size={11}
                className={i <= Math.floor(rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-200 text-gray-200'} />
        ))}
        <span className="text-xs text-gray-400 ml-1 font-semibold">{rating}</span>
    </div>
);

export const ServicesHubScreen: React.FC = () => {
    const navigate = useNavigate();
    const [activeFilter, setActiveFilter] = useState<'all' | 'utility' | 'civic'>('all');
    const [searchQuery, setSearchQuery] = useState('');
    const [hoveredId, setHoveredId] = useState<string | null>(null);

    const filtered = SERVICES.filter(s => {
        const matchesCat = activeFilter === 'all' || s.category === activeFilter;
        const matchesSearch = !searchQuery ||
            s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            s.nameHi.includes(searchQuery) ||
            s.description.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesCat && matchesSearch;
    });

    const availableCount = SERVICES.filter(s => s.available).length;

    return (
        <div className="min-h-screen bg-slate-50">

            {/* ── HERO HEADER with real photo background ─── */}
            <div className="relative overflow-hidden" style={{ minHeight: 360 }}>

                {/* Hero image */}
                <img
                    src="/services-hero.png"
                    alt="Smart City India"
                    className="absolute inset-0 w-full h-full object-cover object-center"
                    style={{ filter: 'brightness(0.5) saturate(1.4) contrast(1.1)' }}
                    onError={e => { (e.target as HTMLImageElement).style.display = 'none'; }}
                />

                {/* Multi-layer overlays for depth and readability */}
                <div className="absolute inset-0 bg-gradient-to-b from-black/10 via-black/25 to-slate-50" />
                <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-transparent to-black/30" />

                {/* Glowing orbs */}
                <div className="absolute top-0 left-0 w-96 h-96 bg-saffron-500/25 rounded-full blur-3xl -ml-32 -mt-32 animate-pulse pointer-events-none" />
                <div className="absolute top-0 right-0 w-72 h-72 bg-blue-400/20 rounded-full blur-3xl -mr-20 -mt-20 pointer-events-none" />

                {/* Content */}
                <div className="relative z-10 max-w-7xl mx-auto px-8 pt-10 pb-28">
                    <div className="flex items-start justify-between">

                        {/* Left text block */}
                        <div>
                            {/* Animated pill badge */}
                            <motion.div
                                initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}
                                className="inline-flex items-center gap-2 bg-saffron-500/90 backdrop-blur text-white text-xs font-bold px-4 py-1.5 rounded-full mb-4 shadow-lg border border-saffron-300/50"
                            >
                                <span className="w-2 h-2 bg-white rounded-full animate-ping inline-block" />
                                <span className="w-2 h-2 bg-white rounded-full absolute" />
                                SUVIDHA — Smart Urban Vikas Digital Helpdesk
                            </motion.div>

                            <motion.h1
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
                                className="text-7xl font-display font-black text-white drop-shadow-2xl leading-none mb-3"
                            >
                                Service Hub
                            </motion.h1>

                            <motion.p
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.18 }}
                                className="text-white/80 text-xl font-light drop-shadow-lg"
                            >
                                सभी नागरिक सेवाएं एक जगह — All Civic Services in One Place
                            </motion.p>

                            {/* Stats row inline */}
                            <motion.div
                                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}
                                className="flex gap-4 mt-5"
                            >
                                {[
                                    { icon: TrendingUp, value: `${availableCount}/${SERVICES.length}`, label: 'Live Services', color: 'text-saffron-300' },
                                    { icon: Clock, value: '< 3 min', label: 'Avg. Processing', color: 'text-green-300' },
                                    { icon: Star, value: '4.5 ★', label: 'Citizen Rating', color: 'text-yellow-300' },
                                ].map(({ icon: Icon, value, label, color }) => (
                                    <div key={label} className="flex items-center gap-2 bg-white/15 backdrop-blur border border-white/25 rounded-xl px-4 py-2.5 text-white shadow-lg">
                                        <Icon size={18} className={color} />
                                        <div>
                                            <p className="font-bold text-base leading-none">{value}</p>
                                            <p className="text-white/55 text-xs mt-0.5">{label}</p>
                                        </div>
                                    </div>
                                ))}
                            </motion.div>
                        </div>

                        {/* Right: Quick service shortcuts */}
                        <motion.div
                            initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}
                            className="flex flex-col gap-2"
                        >
                            {SERVICES.filter(s => s.available).slice(0, 4).map(s => {
                                const Icon = s.icon;
                                return (
                                    <button key={s.id} onClick={() => navigate(`/services/${s.id}`)}
                                        className="flex items-center gap-3 bg-white/15 backdrop-blur border border-white/25 rounded-2xl px-4 py-3 text-white hover:bg-white/30 transition-all group text-left w-52">
                                        <div className="p-1.5 rounded-lg" style={{ backgroundColor: s.accent + '40' }}>
                                            <Icon size={18} style={{ color: s.accent }} />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <p className="font-bold text-sm leading-none">{s.name}</p>
                                            {s.stats.includes('₹') && (
                                                <p className="text-red-300 text-xs mt-0.5">{s.stats}</p>
                                            )}
                                        </div>
                                        <ChevronRight size={14} className="text-white/50 group-hover:text-white transition-colors flex-shrink-0" />
                                    </button>
                                );
                            })}
                        </motion.div>
                    </div>

                    {/* Glassmorphism search bar */}
                    <motion.div
                        initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}
                        className="mt-8 max-w-2xl"
                    >
                        <div className="flex items-center bg-white/20 backdrop-blur-md border-2 border-white/40 rounded-2xl overflow-hidden focus-within:bg-white/30 focus-within:border-saffron-400 transition-all shadow-2xl">
                            <Search size={22} className="text-white/70 ml-5 flex-shrink-0" />
                            <input
                                type="text" value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search services — electricity, water, gas, tax..."
                                className="flex-1 py-4 px-4 bg-transparent outline-none text-white placeholder-white/50 text-base"
                            />
                            {searchQuery && (
                                <button onClick={() => setSearchQuery('')}
                                    className="mr-4 bg-white/25 hover:bg-white/40 text-white w-7 h-7 rounded-full flex items-center justify-center transition-all font-bold text-sm">
                                    ✕
                                </button>
                            )}
                        </div>
                    </motion.div>
                </div>
            </div>

            {/* ── FILTER TABS (overlapping hero) ─── */}
            <div className="max-w-7xl mx-auto px-8 -mt-7 mb-8 relative z-20">
                <div className="flex gap-2 bg-white rounded-2xl shadow-2xl border border-gray-100 p-2 w-fit">
                    {CATEGORIES.map(cat => (
                        <motion.button key={cat.key}
                            onClick={() => setActiveFilter(cat.key as typeof activeFilter)}
                            whileTap={{ scale: 0.96 }}
                            className={`px-6 py-3 rounded-xl font-bold text-sm transition-all duration-200 ${activeFilter === cat.key
                                ? 'bg-navy-800 text-white shadow-lg'
                                : 'text-gray-500 hover:bg-gray-50 hover:text-navy-700'}`}>
                            {cat.label}
                            <span className={`ml-2 px-2 py-0.5 rounded-full text-xs ${activeFilter === cat.key ? 'bg-white/25 text-white' : 'bg-gray-100 text-gray-400'}`}>
                                {cat.key === 'all' ? SERVICES.length : SERVICES.filter(s => s.category === cat.key).length}
                            </span>
                        </motion.button>
                    ))}
                </div>
            </div>

            {/* ── SERVICE CARDS ─── */}
            <div className="max-w-7xl mx-auto px-8 pb-16">
                <AnimatePresence mode="wait">
                    <motion.div
                        key={activeFilter + searchQuery}
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="grid grid-cols-4 gap-7"
                    >
                        {filtered.length === 0 ? (
                            <div className="col-span-4 py-24 text-center">
                                <p className="text-6xl mb-5">🔍</p>
                                <p className="text-3xl font-bold text-navy-900">No services found</p>
                                <p className="text-gray-400 mt-2 text-lg">Try a different keyword</p>
                                <button onClick={() => { setSearchQuery(''); setActiveFilter('all'); }}
                                    className="mt-6 px-8 py-3 bg-navy-700 text-white rounded-xl font-bold hover:bg-navy-600 transition-colors">
                                    Clear filters
                                </button>
                            </div>
                        ) : filtered.map((service, idx) => {
                            const Icon = service.icon;
                            const isHovered = hoveredId === service.id;
                            return (
                                <motion.div key={service.id}
                                    initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.055 }}
                                    onHoverStart={() => setHoveredId(service.id)}
                                    onHoverEnd={() => setHoveredId(null)}
                                    className="relative"
                                >
                                    <motion.button
                                        onClick={() => navigate(`/services/${service.id}`)}
                                        whileHover={{ y: -12 } as any}
                                        whileTap={{ scale: 0.97 }}
                                        transition={{ type: 'spring', stiffness: 280, damping: 22 }}
                                        className="w-full text-left bg-white rounded-[28px] overflow-hidden shadow-lg border-2 border-transparent hover:border-transparent transition-all"
                                        style={{
                                            boxShadow: isHovered ? `0 24px 60px ${service.accent}40` : '0 4px 16px rgba(0,0,0,0.08)'
                                        }}
                                    >
                                        {/* Photo */}
                                        <div className="relative h-52 overflow-hidden">
                                            {/* Fallback gradient (shown if image fails) */}
                                            <div className={`absolute inset-0 bg-gradient-to-br ${service.bgGradient}`} />
                                            <img
                                                src={service.img} alt={service.name}
                                                className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                                                style={{ transform: isHovered ? 'scale(1.1)' : 'scale(1)', transition: 'transform 0.6s ease' }}
                                            />
                                            {/* Photo overlays */}
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/10 to-transparent" />

                                            {/* Top badges */}
                                            <div className="absolute top-3 left-3 flex items-center gap-2 flex-wrap">
                                                <div className="bg-black/50 backdrop-blur rounded-xl px-3 py-1.5 flex items-center gap-1.5">
                                                    <Icon size={14} style={{ color: service.accent }} strokeWidth={2.5} />
                                                    <span className="text-xs font-bold text-white">{service.nameHi}</span>
                                                </div>
                                            </div>

                                            {service.badge && (
                                                <div className={`absolute top-3 right-3 ${service.badgeColor} text-white text-xs font-bold px-3 py-1.5 rounded-full shadow-lg`}>
                                                    {service.badge}
                                                </div>
                                            )}
                                            {!service.available && !service.badge && (
                                                <div className="absolute top-3 right-3 bg-gray-700/80 backdrop-blur text-white text-xs font-bold px-3 py-1.5 rounded-full">
                                                    Coming Soon
                                                </div>
                                            )}

                                            {/* Category pill at bottom of photo */}
                                            <div className="absolute bottom-3 left-3 right-3 flex items-end justify-between">
                                                <span className={`text-xs font-bold px-3 py-1 rounded-full ${service.category === 'utility' ? 'bg-saffron-500 text-white' : 'bg-navy-700 text-white'}`}>
                                                    {service.category === 'utility' ? '⚡ Essential Utility' : '🏛️ Civic Service'}
                                                </span>
                                                {service.available && (
                                                    <div className="bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full flex items-center gap-1">
                                                        <span className="w-1.5 h-1.5 bg-white rounded-full inline-block" />
                                                        Active
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        {/* Card body */}
                                        <div className="p-5">
                                            <div className="flex items-start justify-between mb-2">
                                                <h3 className="text-lg font-bold leading-tight pr-2 transition-colors"
                                                    style={{ color: isHovered ? service.accent : '#0F1C3F' }}>
                                                    {service.name}
                                                </h3>
                                                <motion.div animate={{ x: isHovered ? 3 : 0 }} transition={{ type: 'spring' }}>
                                                    <ChevronRight size={18} className="text-gray-300 flex-shrink-0 mt-0.5" style={{ color: isHovered ? service.accent : undefined }} />
                                                </motion.div>
                                            </div>
                                            <p className="text-xs text-gray-400 leading-snug line-clamp-2 mb-4">
                                                {service.description}
                                            </p>

                                            {/* Bottom stats */}
                                            <div className="flex items-center justify-between pt-3 border-t border-gray-50">
                                                <div className="flex items-center gap-2.5">
                                                    <div className="flex items-center gap-1 text-xs text-gray-400">
                                                        <Clock size={11} /><span>{service.time}</span>
                                                    </div>
                                                    <StarRating rating={service.rating} />
                                                </div>
                                                <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${service.stats.includes('₹') ? 'bg-red-50 text-red-600' : service.stats.includes('No') || service.stats.includes('No c') ? 'bg-green-50 text-green-600' : 'bg-gray-50 text-gray-500'}`}>
                                                    {service.stats}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Thick colour accent bar that grows on hover */}
                                        <motion.div
                                            animate={{ height: isHovered ? 5 : 2 }}
                                            transition={{ duration: 0.2 }}
                                            style={{ backgroundColor: service.accent }}
                                        />
                                    </motion.button>

                                    {/* Hover floating CTA */}
                                    <AnimatePresence>
                                        {isHovered && service.available && (
                                            <motion.button
                                                initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                                                onClick={() => navigate(`/services/${service.id}`)}
                                                className="absolute -bottom-14 left-0 right-0 text-white text-sm font-bold py-3.5 rounded-2xl flex items-center justify-center gap-2 shadow-2xl z-10"
                                                style={{ backgroundColor: service.accent }}
                                            >
                                                Open {service.name} <ArrowRight size={16} />
                                            </motion.button>
                                        )}
                                    </AnimatePresence>
                                </motion.div>
                            );
                        })}
                    </motion.div>
                </AnimatePresence>

                {/* ── EMERGENCY STRIP ─── */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}
                    className="mt-24 relative rounded-3xl overflow-hidden shadow-2xl"
                >
                    {/* Background image (reuse city hero) */}
                    <img src="/services-hero.png" alt="" aria-hidden
                        className="absolute inset-0 w-full h-full object-cover object-bottom"
                        style={{ filter: 'brightness(0.35) saturate(0.7)' }} />
                    <div className="absolute inset-0 bg-gradient-to-r from-red-900/90 via-red-800/80 to-red-900/90" />

                    <div className="relative z-10 p-10 flex items-center gap-8">
                        <div className="text-7xl flex-shrink-0">🚨</div>
                        <div className="flex-1">
                            <h3 className="text-3xl font-display font-bold text-white mb-1">Emergency Helplines</h3>
                            <p className="text-red-200 mb-6">Available 24 × 7 — Save these numbers</p>
                            <div className="flex flex-wrap gap-3">
                                {[
                                    { label: 'Power Outage', num: '1912', emoji: '⚡' },
                                    { label: 'Water Emergency', num: '1916', emoji: '💧' },
                                    { label: 'Gas Leakage', num: '1906', emoji: '🔥' },
                                    { label: 'Ambulance', num: '108', emoji: '🚑' },
                                    { label: 'Fire Brigade', num: '101', emoji: '🚒' },
                                    { label: 'Police', num: '100', emoji: '👮' },
                                ].map(({ label, num, emoji }) => (
                                    <div key={label} className="flex items-center gap-3 bg-white/15 backdrop-blur border border-white/25 text-white px-5 py-3 rounded-2xl hover:bg-white/25 transition-colors cursor-default">
                                        <span className="text-2xl">{emoji}</span>
                                        <div>
                                            <p className="text-xs text-red-200 leading-none">{label}</p>
                                            <p className="font-mono font-black text-2xl leading-tight tracking-wide">{num}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};
