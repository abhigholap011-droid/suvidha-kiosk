import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useLanguageStore, Language } from '../stores/languageStore';
import { ChevronLeft, Volume2, Search } from 'lucide-react';

interface LanguageOption {
    code: Language;
    name: string;
    nativeName: string;
    script: string;
    sample: string;
    popular: boolean;
    rtl?: boolean;
}

const LANGUAGES: LanguageOption[] = [
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', script: 'Devanagari', sample: 'नमस्ते', popular: true },
    { code: 'en', name: 'English', nativeName: 'English', script: 'Latin', sample: 'Hello', popular: true },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी', script: 'Devanagari', sample: 'नमस्कार', popular: true },
    { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', script: 'Gujarati', sample: 'નમસ્તે', popular: true },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', script: 'Tamil', sample: 'வணக்கம்', popular: true },
    { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', script: 'Telugu', sample: 'నమస్కారం', popular: true },
];

export const LanguageSelectionScreen: React.FC = () => {
    const navigate = useNavigate();
    const { i18n } = useTranslation();
    const { setLanguage, voiceEnabled } = useLanguageStore();
    const [searchQuery, setSearchQuery] = useState('');

    const handleLanguageSelect = (langCode: Language) => {
        setLanguage(langCode);
        i18n.changeLanguage(langCode);

        document.documentElement.dir = LANGUAGES.find(l => l.code === langCode)?.rtl ? 'rtl' : 'ltr';
        document.documentElement.lang = langCode;
        document.body.dataset.lang = langCode;

        if (voiceEnabled && window.speechSynthesis) {
            const utterance = new SpeechSynthesisUtterance('Language changed');
            utterance.lang = langCode;
            window.speechSynthesis.speak(utterance);
        }

        setTimeout(() => {
            navigate('/auth/aadhaar');
        }, 500);
    };

    const filteredLanguages = LANGUAGES.filter(l =>
        l.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        l.nativeName.includes(searchQuery)
    );

    return (
        <div className="min-h-screen bg-navy-900 text-white p-8">
            {/* Header */}
            <header className="flex items-center justify-between mb-12">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-navy-200 hover:text-white transition-colors bg-white/5 p-4 rounded-xl border border-white/10"
                >
                    <ChevronLeft size={32} />
                    <span className="text-xl font-medium">Back / वापस</span>
                </button>

                <div className="text-center">
                    <h1 className="text-[48px] font-display mb-2">अपनी भाषा चुनें</h1>
                    <h2 className="text-2xl text-navy-200">Select Your Language</h2>
                </div>

                <button className="flex items-center gap-2 bg-white/10 p-4 rounded-xl border border-white/20">
                    <Volume2 size={32} />
                    <span className="text-xl font-medium">Voice Assist</span>
                </button>
            </header>

            {/* Main Content */}
            <div className="max-w-6xl mx-auto">
                {/* Search Bar */}
                <div className="relative mb-12">
                    <div className="absolute inset-y-0 left-6 flex items-center pointer-events-none">
                        <Search className="text-navy-300 w-8 h-8" />
                    </div>
                    <input
                        type="text"
                        className="w-full bg-white/5 border-2 border-white/20 rounded-2xl py-6 pl-20 pr-8 text-2xl text-white placeholder-navy-300 focus:outline-none focus:border-saffron-400 focus:ring-4 focus:ring-saffron-500/20 transition-all shadow-inner"
                        placeholder="Search language / भाषा खोजें..."
                        value={searchQuery}
                        onChange={e => setSearchQuery(e.target.value)}
                    />
                </div>

                {/* Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    <AnimatePresence>
                        {filteredLanguages.map((lang, idx) => (
                            <motion.button
                                key={lang.code}
                                layout
                                initial={{ opacity: 0, scale: 0.9, y: 20 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9, transition: { duration: 0.2 } }}
                                transition={{ delay: idx * 0.05 }}
                                onClick={() => handleLanguageSelect(lang.code)}
                                className="bg-white text-navy-900 rounded-2xl p-8 flex flex-col items-center justify-center relative overflow-hidden group hover:shadow-[0_0_30px_rgba(255,153,51,0.3)] transition-all duration-300 border-4 border-transparent hover:border-saffron-400 focus:outline-none focus:border-saffron-500"
                            >
                                {/* Active/Hover Background Glow */}
                                <div className="absolute inset-0 bg-gradient-to-br from-white to-navy-50 opacity-0 group-hover:opacity-100 transition-opacity" />

                                <div className="relative z-10 flex flex-col items-center w-full">
                                    <span className="text-[64px] font-display text-navy-600 mb-6 group-hover:scale-110 transition-transform duration-300">
                                        {lang.sample}
                                    </span>

                                    <div className="w-full text-center border-t border-grey-200 pt-4">
                                        <h3 className="text-3xl font-bold font-heading text-navy-900 mb-1">{lang.nativeName}</h3>
                                        <p className="text-xl text-navy-500 font-medium">{lang.name}</p>
                                    </div>

                                    {/* ISO Code Badge */}
                                    <div className="absolute top-4 right-4 bg-navy-100 text-navy-600 text-sm px-3 py-1 rounded-full font-mono font-bold tracking-widest uppercase">
                                        {lang.code}
                                    </div>

                                    {/* Popular Badge */}
                                    {lang.popular && (
                                        <div className="absolute top-4 left-4 flex gap-1">
                                            <div className="w-2 h-2 rounded-full bg-saffron-500" />
                                            <div className="w-2 h-2 rounded-full bg-white border border-grey-300" />
                                            <div className="w-2 h-2 rounded-full bg-green-600" />
                                        </div>
                                    )}
                                </div>
                            </motion.button>
                        ))}
                    </AnimatePresence>
                </div>

                {filteredLanguages.length === 0 && (
                    <div className="text-center py-20 text-navy-200 text-2xl">
                        No languages found matching "{searchQuery}"
                    </div>
                )}
            </div>
        </div>
    );
};
