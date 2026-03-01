import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import {
    Search, Zap, Globe, Moon, Sun, LogOut, Home, Compass, MapPin,
    User, HelpCircle, FileText, ArrowRight, Command
} from 'lucide-react';

interface Action {
    id: string;
    label: string;
    labelHi?: string;
    labelMr?: string;
    icon: React.ElementType;
    category: string;
    shortcut?: string;
    action: () => void;
}

const CommandCenter: React.FC = () => {
    const { i18n } = useTranslation();
    const navigate = useNavigate();
    const [isOpen, setIsOpen] = useState(false);
    const [query, setQuery] = useState('');
    const [selectedIdx, setSelectedIdx] = useState(0);
    const inputRef = useRef<HTMLInputElement>(null);
    const [isDark, setIsDark] = useState(false);

    const actions: Action[] = [
        // Navigation
        { id: 'nav-dashboard', label: 'Go to Dashboard', labelHi: 'डैशबोर्ड पर जाएं', labelMr: 'डॅशबोर्डवर जा', icon: Home, category: 'Navigation', action: () => navigate('/dashboard') },
        { id: 'nav-services', label: 'Go to Services', labelHi: 'सेवाओं पर जाएं', labelMr: 'सेवांवर जा', icon: Compass, category: 'Navigation', action: () => navigate('/services') },
        { id: 'nav-track', label: 'Track Applications', labelHi: 'आवेदन ट्रैक करें', labelMr: 'अर्ज ट्रॅक करा', icon: MapPin, category: 'Navigation', action: () => navigate('/track') },
        { id: 'nav-profile', label: 'View Profile', labelHi: 'प्रोफ़ाइल देखें', labelMr: 'प्रोफाइल पहा', icon: User, category: 'Navigation', action: () => navigate('/profile') },
        { id: 'nav-help', label: 'Help & Support', labelHi: 'सहायता', labelMr: 'मदत', icon: HelpCircle, category: 'Navigation', action: () => navigate('/help') },
        // Services
        { id: 'svc-electricity', label: 'Pay Electricity Bill', labelHi: 'बिजली बिल भरें', labelMr: 'वीज बिल भरा', icon: Zap, category: 'Services', action: () => navigate('/services/electricity') },
        { id: 'svc-certificates', label: 'Get Certificates', labelHi: 'प्रमाणपत्र प्राप्त करें', labelMr: 'प्रमाणपत्रे मिळवा', icon: FileText, category: 'Services', action: () => navigate('/services/certificates') },
        // Language
        { id: 'lang-en', label: 'Switch to English', labelHi: 'English में बदलें', labelMr: 'English वर बदला', icon: Globe, category: 'Settings', shortcut: '⌘E', action: () => i18n.changeLanguage('en') },
        { id: 'lang-hi', label: 'Switch to Hindi', labelHi: 'हिंदी में बदलें', labelMr: 'हिंदीवर बदला', icon: Globe, category: 'Settings', shortcut: '⌘H', action: () => i18n.changeLanguage('hi') },
        { id: 'lang-mr', label: 'Switch to Marathi', labelHi: 'मराठी में बदलें', labelMr: 'मराठीवर बदला', icon: Globe, category: 'Settings', shortcut: '⌘M', action: () => i18n.changeLanguage('mr') },
        // Theme
        { id: 'dark-mode', label: 'Toggle Dark Mode', labelHi: 'डार्क मोड बदलें', labelMr: 'डार्क मोड बदला', icon: isDark ? Sun : Moon, category: 'Settings', shortcut: '⌘D', action: () => { setIsDark(d => !d); document.documentElement.classList.toggle('dark'); } },
        // Auth
        { id: 'logout', label: 'Log Out', labelHi: 'लॉग आउट', labelMr: 'लॉग आउट', icon: LogOut, category: 'Account', action: () => navigate('/') },
    ];

    const getLabel = (a: Action) => {
        if (i18n.language === 'hi' && a.labelHi) return a.labelHi;
        if (i18n.language === 'mr' && a.labelMr) return a.labelMr;
        return a.label;
    };

    const filtered = query.trim()
        ? actions.filter(a => {
            const q = query.toLowerCase();
            return a.label.toLowerCase().includes(q) || a.labelHi?.includes(query) || a.labelMr?.includes(query) || a.category.toLowerCase().includes(q);
        })
        : actions;

    // Keyboard shortcut: Ctrl+K / Cmd+K
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
                e.preventDefault();
                setIsOpen(v => !v);
            }
            if (e.key === 'Escape') setIsOpen(false);
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, []);

    useEffect(() => {
        if (isOpen) { setQuery(''); setSelectedIdx(0); setTimeout(() => inputRef.current?.focus(), 100); }
    }, [isOpen]);

    // Keyboard nav
    const handleKeyDown = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'ArrowDown') { e.preventDefault(); setSelectedIdx(i => Math.min(i + 1, filtered.length - 1)); }
        if (e.key === 'ArrowUp') { e.preventDefault(); setSelectedIdx(i => Math.max(i - 1, 0)); }
        if (e.key === 'Enter' && filtered[selectedIdx]) {
            filtered[selectedIdx].action();
            setIsOpen(false);
        }
    }, [filtered, selectedIdx]);

    const grouped = filtered.reduce((acc, a) => {
        if (!acc[a.category]) acc[a.category] = [];
        acc[a.category].push(a);
        return acc;
    }, {} as Record<string, Action[]>);

    let flatIdx = -1;

    return (
        <>
            {/* Trigger Hint */}
            <motion.button
                onClick={() => setIsOpen(true)}
                whileHover={{ scale: 1.02 }}
                className="fixed top-4 right-4 z-[90] flex items-center gap-2 bg-white/80 backdrop-blur-xl border border-gray-200 shadow-lg rounded-xl px-3 py-2 text-sm text-gray-500 hover:text-navy-700 hover:border-navy-200 transition-all group"
            >
                <Search size={14} /> <span className="font-medium">Search...</span>
                <kbd className="hidden sm:inline-flex items-center gap-0.5 bg-gray-100 border border-gray-200 rounded-md px-1.5 py-0.5 text-[10px] font-mono font-bold text-gray-400 group-hover:text-navy-500 group-hover:bg-navy-50 transition-colors">
                    <Command size={10} />K
                </kbd>
            </motion.button>

            {/* Modal */}
            <AnimatePresence>
                {isOpen && (
                    <>
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setIsOpen(false)} className="fixed inset-0 bg-black/40 backdrop-blur-sm z-[200]" />
                        <motion.div
                            initial={{ opacity: 0, y: -20, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -20, scale: 0.95 }}
                            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                            className="fixed top-[15%] left-1/2 -translate-x-1/2 w-[560px] max-h-[480px] bg-white/95 backdrop-blur-2xl rounded-2xl shadow-[0_25px_80px_rgba(0,0,0,0.25)] border border-gray-200/60 overflow-hidden z-[201] flex flex-col"
                        >
                            {/* Search Input */}
                            <div className="flex items-center gap-3 px-5 py-4 border-b border-gray-100">
                                <Search size={20} className="text-gray-400 flex-shrink-0" />
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={query}
                                    onChange={e => { setQuery(e.target.value); setSelectedIdx(0); }}
                                    onKeyDown={handleKeyDown}
                                    placeholder={i18n.language === 'hi' ? 'कुछ भी खोजें या टाइप करें...' : i18n.language === 'mr' ? 'काहीही शोधा किंवा टाइप करा...' : 'Search actions, pages, settings...'}
                                    className="flex-1 bg-transparent text-lg font-medium text-navy-900 placeholder-gray-400 outline-none"
                                />
                                <kbd className="bg-gray-100 border border-gray-200 rounded-md px-2 py-0.5 text-[11px] font-mono font-bold text-gray-400">ESC</kbd>
                            </div>

                            {/* Results */}
                            <div className="flex-1 overflow-y-auto p-2 max-h-[380px]">
                                {Object.entries(grouped).map(([category, items]) => (
                                    <div key={category} className="mb-2">
                                        <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest px-3 py-1.5">{category}</p>
                                        {items.map(action => {
                                            flatIdx++;
                                            const isSelected = flatIdx === selectedIdx;
                                            const Icon = action.icon;
                                            const currentIdx = flatIdx;
                                            return (
                                                <motion.button
                                                    key={action.id}
                                                    onClick={() => { action.action(); setIsOpen(false); }}
                                                    onMouseEnter={() => setSelectedIdx(currentIdx)}
                                                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-left transition-all ${isSelected ? 'bg-navy-800 text-white shadow-lg' : 'text-navy-900 hover:bg-gray-50'}`}
                                                >
                                                    <div className={`p-1.5 rounded-lg ${isSelected ? 'bg-white/20' : 'bg-gray-100'}`}>
                                                        <Icon size={16} className={isSelected ? 'text-white' : 'text-gray-500'} />
                                                    </div>
                                                    <span className="flex-1 font-semibold text-sm">{getLabel(action)}</span>
                                                    {action.shortcut && (
                                                        <kbd className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded ${isSelected ? 'bg-white/20 text-white/70' : 'bg-gray-100 text-gray-400'}`}>{action.shortcut}</kbd>
                                                    )}
                                                    <ArrowRight size={14} className={`${isSelected ? 'text-white/60' : 'text-gray-300'}`} />
                                                </motion.button>
                                            );
                                        })}
                                    </div>
                                ))}
                                {filtered.length === 0 && (
                                    <div className="py-12 text-center">
                                        <p className="text-gray-400 font-medium">No results found</p>
                                        <p className="text-gray-300 text-sm mt-1">Try a different search</p>
                                    </div>
                                )}
                            </div>

                            {/* Footer */}
                            <div className="px-4 py-2.5 border-t border-gray-100 flex items-center justify-between text-[10px] text-gray-400 font-medium bg-gray-50/50">
                                <div className="flex items-center gap-3">
                                    <span className="flex items-center gap-1"><kbd className="bg-gray-200 rounded px-1 text-[9px]">↑↓</kbd> Navigate</span>
                                    <span className="flex items-center gap-1"><kbd className="bg-gray-200 rounded px-1 text-[9px]">↵</kbd> Select</span>
                                    <span className="flex items-center gap-1"><kbd className="bg-gray-200 rounded px-1 text-[9px]">ESC</kbd> Close</span>
                                </div>
                                <span className="uppercase tracking-widest font-bold">SUVIDHA Command Center</span>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </>
    );
};

export default CommandCenter;
