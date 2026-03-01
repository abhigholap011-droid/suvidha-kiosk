import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageCircle, X, Send, Bot, User, Sparkles, Globe2, Mic, MicOff, Volume2, VolumeX, ImagePlus } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { useTranslation } from 'react-i18next';
import ReactMarkdown from 'react-markdown';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

interface Message {
    role: 'user' | 'bot';
    text: string;
    timestamp: Date;
    image?: string;
}

const LANG_NAMES: Record<string, string> = {
    en: 'English', hi: 'Hindi', mr: 'Marathi',
    gu: 'Gujarati', ta: 'Tamil', te: 'Telugu',
};

const LANG_CODES_SPEECH: Record<string, string> = {
    en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN',
    gu: 'gu-IN', ta: 'ta-IN', te: 'te-IN',
};

/* ─── OFFLINE FALLBACK ──────────────────────────────── */
function getOfflineResponse(query: string, lang: string): string {
    const q = query.toLowerCase();
    const responses: Record<string, Record<string, string>> = {
        electricity: {
            en: '⚡ **Electricity Services:**\n- Pay bill online or at kiosk\n- Lodge complaint: Call **1912**\n- New connection: Apply via Certificates section\n- Power outage helpline: **1912**',
            hi: '⚡ **बिजली सेवाएं:**\n- बिल ऑनलाइन या कियोस्क पर भरें\n- शिकायत: **1912** पर कॉल करें\n- नया कनेक्शन: प्रमाणपत्र से आवेदन करें\n- बिजली हेल्पलाइन: **1912**',
            mr: '⚡ **वीज सेवा:**\n- बिल ऑनलाइन किंवा कियोस्कवर भरा\n- तक्रार: **1912** वर कॉल करा\n- वीज खंडित हेल्पलाइन: **1912**',
        },
        water: {
            en: '💧 **Water Services:**\n- Pay water bill at kiosk or online\n- Water emergency: **1916**\n- Supply: 6–9 AM & 5–8 PM daily',
            hi: '💧 **पानी सेवाएं:**\n- पानी बिल कियोस्क/ऑनलाइन भरें\n- पानी हेल्पलाइन: **1916**\n- आपूर्ति: सुबह 6–9 और शाम 5–8',
            mr: '💧 **पाणी सेवा:**\n- पाणी बिल कियोस्क/ऑनलाइन भरा\n- पाणी हेल्पलाइन: **1916**\n- पुरवठा: सकाळी 6–9 आणि संध्याकाळी 5–8',
        },
        gas: {
            en: '🔥 **Gas Services:**\n- Book cylinder online\n- Gas leakage: **1906**\n- Track delivery in the app',
            hi: '🔥 **गैस सेवाएं:**\n- सिलेंडर ऑनलाइन बुक करें\n- गैस रिसाव: **1906**\n- ऐप में डिलीवरी ट्रैक करें',
            mr: '🔥 **गॅस सेवा:**\n- सिलिंडर ऑनलाइन बुक करा\n- गॅस गळती: **1906**\n- ऐपमध्ये डिलिव्हरी ट्रॅक करा',
        },
        emergency: {
            en: '🚨 **Emergency Helplines:**\n- ⚡ Power: **1912**\n- 💧 Water: **1916**\n- 🔥 Gas: **1906**\n- 🚑 Ambulance: **108**\n- 🚒 Fire: **101**',
            hi: '🚨 **आपातकालीन हेल्पलाइन:**\n- ⚡ बिजली: **1912**\n- 💧 पानी: **1916**\n- 🔥 गैस: **1906**\n- 🚑 एम्बुलेंस: **108**\n- 🚒 दमकल: **101**',
            mr: '🚨 **आपत्कालीन हेल्पलाइन:**\n- ⚡ वीज: **1912**\n- 💧 पाणी: **1916**\n- 🔥 गॅस: **1906**\n- 🚑 रुग्णवाहिका: **108**\n- 🚒 अग्निशमन: **101**',
        },
        tax: {
            en: '🏠 **Property Tax:**\n- Pay before March 31 for **15% rebate!**\n- Pay online, at kiosk, or bank',
            hi: '🏠 **संपत्ति कर:**\n- 31 मार्च पहले भरें और **15% छूट** पाएं!\n- ऑनलाइन, कियोस्क या बैंक में भरें',
            mr: '🏠 **मालमत्ता कर:**\n- 31 मार्चपूर्वी भरा आणि **15% सूट** मिळवा!\n- ऑनलाइन, कियोस्क किंवा बँकेत भरा',
        },
    };
    const defaultResp: Record<string, string> = {
        en: "👋 I'm your **SUVIDHA AI Assistant**! I can help with:\n- ⚡ Electricity\n- 💧 Water\n- 🔥 Gas\n- 🏠 Property Tax\n- 🚨 Emergency Helplines\n\nTry asking about any service!",
        hi: "👋 मैं आपका **सुविधा AI सहायक** हूं!\n- ⚡ बिजली\n- 💧 पानी\n- 🔥 गैस\n- 🏠 संपत्ति कर\n- 🚨 हेल्पलाइन\n\nकिसी भी सेवा के बारे में पूछें!",
        mr: "👋 मी तुमचा **सुविधा AI सहाय्यक** आहे!\n- ⚡ वीज\n- 💧 पाणी\n- 🔥 गॅस\n- 🏠 मालमत्ता कर\n- 🚨 हेल्पलाइन\n\nकोणत्याही सेवेबद्दल विचारा!",
    };
    const keywords: Record<string, string[]> = {
        electricity: ['electric', 'bijli', 'बिजली', 'वीज', 'power', 'light', 'bill'],
        water: ['water', 'pani', 'पानी', 'jal', 'जल'],
        gas: ['gas', 'cylinder', 'गैस', 'गॅस', 'lpg', 'सिलेंडर'],
        emergency: ['emergency', 'helpline', 'आपातकाल', 'आपत्काल', 'ambulance', 'fire', '108', '101', '1912'],
        tax: ['tax', 'property', 'कर', 'संपत्ति', 'मालमत्ता'],
    };
    for (const [key, words] of Object.entries(keywords)) {
        if (words.some(w => q.includes(w))) return responses[key]?.[lang] || responses[key]?.en || defaultResp.en;
    }
    return defaultResp[lang] || defaultResp.en;
}

/* ─── COMPONENT ──────────────────────────────────────── */
const AdvancedChat: React.FC = () => {
    const { i18n } = useTranslation();
    const [isOpen, setIsOpen] = useState(false);
    const [input, setInput] = useState('');
    const [messages, setMessages] = useState<Message[]>([
        { role: 'bot', text: getWelcome(i18n.language), timestamp: new Date() }
    ]);
    const [isTyping, setIsTyping] = useState(false);
    const [unread, setUnread] = useState(0);
    const [isListening, setIsListening] = useState(false);
    const [voiceEnabled, setVoiceEnabled] = useState(true);
    const scrollRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const recognitionRef = useRef<any>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [imageFile, setImageFile] = useState<{ base64: string; preview: string } | null>(null);

    function getWelcome(lang: string): string {
        const w: Record<string, string> = {
            en: "👋 Hello! I'm your **SUVIDHA AI Assistant**. Ask me anything or tap the 🎤 mic to speak!",
            hi: "👋 नमस्ते! मैं आपका **सुविधा AI सहायक** हूं। कुछ भी पूछें या 🎤 माइक दबाकर बोलें!",
            mr: "👋 नमस्कार! मी तुमचा **सुविधा AI सहाय्यक** आहे. काहीही विचारा किंवा 🎤 माइक वापरा!",
        };
        return w[lang] || w.en;
    }

    useEffect(() => { scrollRef.current?.scrollIntoView({ behavior: 'smooth' }); }, [messages]);
    useEffect(() => { if (isOpen) { setUnread(0); inputRef.current?.focus(); } }, [isOpen]);
    useEffect(() => {
        setMessages(prev => {
            if (prev.length === 1 && prev[0].role === 'bot') {
                return [{ role: 'bot', text: getWelcome(i18n.language), timestamp: new Date() }];
            }
            return prev;
        });
    }, [i18n.language]);

    /* ── IMAGE UPLOAD ───────────────────────────────── */
    const handleImageUpload = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
            const result = reader.result as string;
            const base64 = result.split(',')[1];
            setImageFile({ base64, preview: result });
        };
        reader.readAsDataURL(file);
        e.target.value = '';
    }, []);

    /* ── VOICE: Speech-to-Text ──────────────────────── */
    const startListening = useCallback(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRecognition) {
            setMessages(prev => [...prev, { role: 'bot', text: '⚠️ Speech recognition not supported in this browser. Try Chrome!', timestamp: new Date() }]);
            return;
        }
        const recognition = new SpeechRecognition();
        recognition.lang = LANG_CODES_SPEECH[i18n.language] || 'en-IN';
        recognition.interimResults = false;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => setIsListening(true);
        recognition.onend = () => setIsListening(false);
        recognition.onerror = () => setIsListening(false);

        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setInput(transcript);
            // Auto-send after short delay so user sees what was heard
            setTimeout(() => {
                sendMessage(transcript);
            }, 300);
        };

        recognitionRef.current = recognition;
        recognition.start();
    }, [i18n.language]);

    const stopListening = useCallback(() => {
        recognitionRef.current?.stop();
        setIsListening(false);
    }, []);

    /* ── VOICE: Text-to-Speech ──────────────────────── */
    const speakResponse = useCallback((text: string) => {
        if (!voiceEnabled) return;
        // Strip markdown for cleaner speech
        const clean = text.replace(/[*#_`\[\]()>!]/g, '').replace(/\n/g, '. ').replace(/\s+/g, ' ').trim();
        if (!clean) return;
        window.speechSynthesis.cancel();
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = LANG_CODES_SPEECH[i18n.language] || 'en-IN';
        utterance.rate = 0.95;
        utterance.pitch = 1;
        window.speechSynthesis.speak(utterance);
    }, [voiceEnabled, i18n.language]);

    /* ── AGENTIC: Process action codes from AI ────────── */
    const processActions = useCallback((botText: string): string => {
        let cleaned = botText;
        // Language switching
        const langMatch = cleaned.match(/\[ACTION:SET_(\w+)\]/);
        if (langMatch) {
            const langCode = langMatch[1].toLowerCase();
            if (['en', 'hi', 'mr', 'gu', 'ta', 'te'].includes(langCode)) {
                i18n.changeLanguage(langCode);
            }
            cleaned = cleaned.replace(/\[ACTION:SET_\w+\]/g, '').trim();
        }
        // Dark mode
        if (cleaned.includes('[ACTION:DARK_MODE]')) {
            document.documentElement.classList.toggle('dark');
            cleaned = cleaned.replace(/\[ACTION:DARK_MODE\]/g, '').trim();
        }
        // Navigate
        const navMatch = cleaned.match(/\[ACTION:NAV_(\w+)\]/);
        if (navMatch) {
            const target = navMatch[1].toLowerCase();
            const routes: Record<string, string> = { dashboard: '/dashboard', services: '/services', profile: '/profile', help: '/help', track: '/track' };
            if (routes[target]) window.location.hash = routes[target];
            cleaned = cleaned.replace(/\[ACTION:NAV_\w+\]/g, '').trim();
        }
        return cleaned;
    }, [i18n]);

    /* ── SEND MESSAGE ────────────────────────────────── */
    const sendMessage = useCallback(async (overrideInput?: string) => {
        const text = overrideInput || input;
        if ((!text.trim() && !imageFile) || isTyping) return;
        const userMsg: Message = { role: 'user', text: text || '🖼️ Image attached', timestamp: new Date(), image: imageFile?.preview };
        setMessages(prev => [...prev, userMsg]);
        const currentImage = imageFile;
        if (!overrideInput) setInput('');
        setImageFile(null);
        setIsTyping(true);

        const maxRetries = 3;
        for (let attempt = 0; attempt < maxRetries; attempt++) {
            try {
                if (!API_KEY) throw new Error('No API key');
                const genAI = new GoogleGenerativeAI(API_KEY);
                const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

                const langName = LANG_NAMES[i18n.language] || 'English';
                const prompt = `You are SUVIDHA AI Assistant — a smart, friendly, helpful civic services assistant for the SUVIDHA Smart City Citizen Portal (India).

RULES:
- Dashboard is in ${langName} (${i18n.language}). ALWAYS respond in ${langName}.
- If the user speaks a different language, detect it and reply in THEIR language.
- Be concise (2-4 sentences). Use bullet points for lists.
- Know about: electricity, water, gas, property tax, waste management, certificates, complaints, emergency helplines.
- Emergencies: Power=1912, Water=1916, Gas=1906, Ambulance=108, Fire=101.
- Be warm, professional, use emojis sparingly.

AGENTIC ACTIONS (include these exact codes when user asks):
- To switch to Hindi: include [ACTION:SET_HI]
- To switch to English: include [ACTION:SET_EN]
- To switch to Marathi: include [ACTION:SET_MR]
- To toggle dark mode: include [ACTION:DARK_MODE]
- To navigate to services: include [ACTION:NAV_SERVICES]
- To navigate to profile: include [ACTION:NAV_PROFILE]
- To navigate to help: include [ACTION:NAV_HELP]

User says: ${text}`;

                const parts: any[] = [{ text: prompt }];
                if (currentImage) {
                    parts.push({ inlineData: { mimeType: 'image/jpeg', data: currentImage.base64 } });
                }

                const result = await model.generateContent(parts);
                let botText = result.response.text();
                botText = processActions(botText);
                setMessages(prev => [...prev, { role: 'bot', text: botText, timestamp: new Date() }]);
                if (!isOpen) setUnread(prev => prev + 1);
                speakResponse(botText);
                setIsTyping(false);
                return;
            } catch (err: any) {
                console.error(`[SUVIDHA AI] Attempt ${attempt + 1}/${maxRetries}:`, err);
                if (err?.message?.includes('429') && attempt < maxRetries - 1) {
                    await new Promise(r => setTimeout(r, 3000));
                    continue;
                }
                const fallback = getOfflineResponse(text, i18n.language);
                setMessages(prev => [...prev, { role: 'bot', text: fallback, timestamp: new Date() }]);
                speakResponse(fallback);
                setIsTyping(false);
                return;
            }
        }
    }, [input, isTyping, i18n.language, isOpen, processActions, speakResponse]);

    const handleSend = useCallback(() => sendMessage(), [sendMessage]);
    const formatTime = (d: Date) => d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const placeholders: Record<string, string> = {
        en: 'Ask about services, bills, complaints...',
        hi: 'सेवाओं, बिलों, शिकायतों के बारे में पूछें...',
        mr: 'सेवा, बिले, तक्रारींबद्दल विचारा...',
    };

    return (
        <div className="fixed bottom-6 right-6 z-[100] font-sans">
            {/* Floating Button */}
            <motion.button
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.92 }}
                onClick={() => setIsOpen(!isOpen)}
                className="relative bg-gradient-to-br from-navy-800 to-navy-900 text-white p-4 rounded-2xl shadow-[0_10px_40px_rgba(26,54,93,0.5)] flex items-center justify-center border border-white/10 group"
            >
                <AnimatePresence mode="wait">
                    {isOpen ? (
                        <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }} transition={{ duration: 0.2 }}>
                            <X size={26} />
                        </motion.div>
                    ) : (
                        <motion.div key="chat" initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }} transition={{ duration: 0.2 }} className="relative">
                            <MessageCircle size={26} />
                            {/* Pulse ring when not open */}
                            <motion.span className="absolute -inset-2 rounded-full border-2 border-white/30" animate={{ scale: [1, 1.3, 1], opacity: [0.5, 0, 0.5] }} transition={{ duration: 2, repeat: Infinity }} />
                        </motion.div>
                    )}
                </AnimatePresence>
                {unread > 0 && !isOpen && (
                    <motion.span initial={{ scale: 0 }} animate={{ scale: 1 }} className="absolute -top-1.5 -right-1.5 bg-red-500 text-white text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center ring-2 ring-white shadow-lg">
                        {unread}
                    </motion.span>
                )}
            </motion.button>

            {/* Chat Window */}
            <AnimatePresence>
                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 40, scale: 0.9 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 40, scale: 0.9 }}
                        transition={{ type: 'spring', stiffness: 300, damping: 25 }}
                        className="absolute bottom-[72px] right-0 w-[400px] h-[580px] bg-white/95 backdrop-blur-2xl border border-gray-200/60 shadow-[0_25px_80px_-12px_rgba(0,0,0,0.25)] rounded-[1.75rem] overflow-hidden flex flex-col"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-navy-800 via-navy-900 to-navy-800 p-4 text-white relative overflow-hidden">
                            <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, white 1px, transparent 0)', backgroundSize: '20px 20px' }} />
                            <div className="relative z-10 flex items-center gap-3">
                                <div className="relative">
                                    <div className="bg-white/15 backdrop-blur p-2.5 rounded-xl border border-white/20">
                                        <Sparkles size={20} className="text-saffron-400" />
                                    </div>
                                    <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-green-400 rounded-full ring-2 ring-navy-900" />
                                </div>
                                <div className="flex-1">
                                    <h3 className="font-black text-sm tracking-tight">SUVIDHA AI</h3>
                                    <div className="flex items-center gap-1.5 mt-0.5">
                                        <Globe2 size={10} className="text-green-300" />
                                        <p className="text-[10px] text-white/60 font-medium">{LANG_NAMES[i18n.language] || 'English'} • Voice + Agentic</p>
                                    </div>
                                </div>
                                {/* Voice toggle */}
                                <button onClick={() => { setVoiceEnabled(v => !v); window.speechSynthesis.cancel(); }} className={`p-1.5 rounded-lg transition-colors ${voiceEnabled ? 'bg-green-500/20 text-green-300' : 'bg-white/10 text-white/40'}`} title={voiceEnabled ? 'Voice ON' : 'Voice OFF'}>
                                    {voiceEnabled ? <Volume2 size={16} /> : <VolumeX size={16} />}
                                </button>
                                <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/10 rounded-lg transition-colors"><X size={16} className="text-white/60" /></button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-gradient-to-b from-gray-50/50 to-white">
                            {messages.map((msg, i) => (
                                <motion.div
                                    key={i}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    transition={{ duration: 0.25 }}
                                    className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
                                >
                                    <div className={`flex items-end gap-2 max-w-[85%] ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                                        <div className={`flex-shrink-0 w-7 h-7 rounded-lg flex items-center justify-center text-[11px] font-bold shadow-sm border
                                            ${msg.role === 'user' ? 'bg-navy-800 text-white border-navy-700' : 'bg-gradient-to-br from-saffron-50 to-saffron-100 text-saffron-600 border-saffron-200'}`}>
                                            {msg.role === 'user' ? <User size={14} /> : <Bot size={14} />}
                                        </div>
                                        <div>
                                            <div className={`p-3 rounded-2xl text-[13px] leading-relaxed shadow-sm
                                                ${msg.role === 'user'
                                                    ? 'bg-navy-800 text-white rounded-tr-md'
                                                    : 'bg-white text-gray-800 rounded-tl-md border border-gray-100 shadow-[0_2px_8px_rgba(0,0,0,0.04)]'
                                                }`}
                                            >
                                                {msg.image && (
                                                    <img src={msg.image} alt="uploaded" className="rounded-xl mb-2 max-w-[200px] max-h-[150px] object-cover border border-white/20" />
                                                )}
                                                <div className="prose prose-sm max-w-none prose-p:my-1 prose-ul:my-1 prose-li:my-0.5">
                                                    <ReactMarkdown>{msg.text}</ReactMarkdown>
                                                </div>
                                            </div>
                                            <p className={`text-[10px] mt-1 font-medium ${msg.role === 'user' ? 'text-right text-gray-400' : 'text-gray-300'}`}>{formatTime(msg.timestamp)}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            ))}
                            {isTyping && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex items-center gap-2 ml-9">
                                    <div className="bg-white border border-gray-100 shadow-sm rounded-2xl rounded-tl-md px-4 py-3 flex items-center gap-1.5">
                                        {[0, 1, 2].map(i => (
                                            <motion.span key={i} className="w-2 h-2 bg-gray-300 rounded-full" animate={{ y: [0, -6, 0] }} transition={{ duration: 0.6, repeat: Infinity, delay: i * 0.15 }} />
                                        ))}
                                    </div>
                                </motion.div>
                            )}
                            <div ref={scrollRef} />
                        </div>

                        {/* Input Area */}
                        <div className="p-3 bg-white border-t border-gray-100/80">
                            {/* Voice Listening Indicator */}
                            <AnimatePresence>
                                {isListening && (
                                    <motion.div
                                        initial={{ height: 0, opacity: 0 }}
                                        animate={{ height: 'auto', opacity: 1 }}
                                        exit={{ height: 0, opacity: 0 }}
                                        className="mb-2 flex items-center gap-2 justify-center py-2 bg-red-50 rounded-xl border border-red-100"
                                    >
                                        <motion.div className="w-3 h-3 bg-red-500 rounded-full" animate={{ scale: [1, 1.4, 1] }} transition={{ duration: 0.8, repeat: Infinity }} />
                                        <span className="text-xs font-bold text-red-600 uppercase tracking-wider">Listening...</span>
                                        <button onClick={stopListening} className="text-red-400 hover:text-red-600 ml-1"><X size={14} /></button>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            {/* Image Preview */}
                            <AnimatePresence>
                                {imageFile && (
                                    <motion.div initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }} className="mb-2 flex items-center gap-2 p-2 bg-blue-50 rounded-xl border border-blue-100">
                                        <img src={imageFile.preview} alt="preview" className="w-12 h-12 object-cover rounded-lg border border-blue-200" />
                                        <span className="text-xs text-blue-600 font-semibold flex-1">Image attached</span>
                                        <button onClick={() => setImageFile(null)} className="text-blue-400 hover:text-blue-600"><X size={14} /></button>
                                    </motion.div>
                                )}
                            </AnimatePresence>

                            <input ref={fileInputRef} type="file" accept="image/*" onChange={handleImageUpload} className="hidden" />

                            <div className="flex gap-1.5 items-center bg-gray-50 rounded-xl p-1.5 border border-gray-100 focus-within:border-navy-300 focus-within:ring-2 focus-within:ring-navy-100 transition-all">
                                {/* Mic Button */}
                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={isListening ? stopListening : startListening}
                                    className={`p-2.5 rounded-lg transition-all ${isListening
                                        ? 'bg-red-500 text-white shadow-lg shadow-red-500/30'
                                        : 'bg-white text-gray-400 hover:text-navy-600 hover:bg-gray-100 border border-gray-200'
                                        }`}
                                    title="Voice input"
                                >
                                    {isListening ? <MicOff size={16} /> : <Mic size={16} />}
                                </motion.button>
                                {/* Image Upload Button */}
                                <motion.button
                                    whileHover={{ scale: 1.1 }}
                                    whileTap={{ scale: 0.9 }}
                                    onClick={() => fileInputRef.current?.click()}
                                    className="p-2.5 rounded-lg bg-white text-gray-400 hover:text-blue-500 hover:bg-blue-50 border border-gray-200 transition-all"
                                    title="Upload image"
                                >
                                    <ImagePlus size={16} />
                                </motion.button>
                                <input
                                    ref={inputRef}
                                    type="text"
                                    value={input}
                                    onChange={e => setInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && handleSend()}
                                    placeholder={placeholders[i18n.language] || placeholders.en}
                                    className="flex-1 bg-transparent border-none px-2 py-2 text-sm text-navy-900 placeholder-gray-400 outline-none font-medium"
                                />
                                <motion.button
                                    whileHover={{ scale: 1.05 }}
                                    whileTap={{ scale: 0.95 }}
                                    onClick={handleSend}
                                    disabled={!input.trim() || isTyping}
                                    className="bg-navy-800 hover:bg-navy-700 text-white p-2.5 rounded-lg transition-colors disabled:opacity-40 disabled:cursor-not-allowed shadow-sm"
                                >
                                    <Send size={16} />
                                </motion.button>
                            </div>
                            <p className="text-center text-[9px] text-gray-300 mt-2 font-medium tracking-wider">🎤 Voice + 📷 Vision + 🤖 Agentic • Powered by Gemini</p>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdvancedChat;
