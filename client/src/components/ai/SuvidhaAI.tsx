import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, X, Send, Volume2, Bot, Globe, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { useTranslation } from 'react-i18next';

const API_KEY = import.meta.env.VITE_GEMINI_API_KEY || '';

interface Message {
    id: string;
    sender: 'user' | 'ai';
    text: string;
    actions?: { label: string; path: string }[];
}

/* eslint-disable @typescript-eslint/no-explicit-any */
type SpeechRecognitionInstance = any;
type SpeechRecognitionEvent = any;
type SpeechRecognitionErrorEvent = any;

const LANG_CODES: Record<string, string> = {
    en: 'en-IN', hi: 'hi-IN', mr: 'mr-IN', gu: 'gu-IN', ta: 'ta-IN', te: 'te-IN'
};
const LANG_LABELS: Record<string, string> = {
    en: 'English', hi: 'Hindi', mr: 'Marathi', gu: 'Gujarati', ta: 'Tamil', te: 'Telugu'
};
const LANG_NATIVE: Record<string, string> = {
    en: 'English', hi: 'हिन्दी', mr: 'मराठी', gu: 'ગુજરાતી', ta: 'தமிழ்', te: 'తెలుగు'
};

function getAIResponse(input: string, lang: string): { text: string; actions?: { label: string; path: string }[] } {
    const q = input.toLowerCase();

    // Helper to get localized text
    const t = (en: string, hi: string, mr: string) => lang === 'hi' ? hi : lang === 'mr' ? mr : en;

    if (/electricity|electric|bijli|power|light|volt|वीज|विद्युत|बिजली/.test(q)) {
        if (/bill|pay|payment|भरणा|बिल|बिल्/.test(q))
            return {
                text: t("I'll take you to electricity bill payment. Keep your Consumer Number ready.", "मैं आपको बिजली बिल भुगतान पर ले चलता हूँ। अपना कंज्यूमर नंबर तैयार रखें।", "मी तुम्हाला वीज बिल भरण्यासाठी घेऊन जातो. तुमचा ग्राहक क्रमांक तयार ठेवा."),
                actions: [{ label: '⚡ Pay Electricity Bill', path: '/services/electricity' }]
            };
        if (/complaint|outage|fault|no power|शिकायत|तक्रार|कटौती/.test(q))
            return {
                text: t('Power outage complaint logged. Our team responds within four to six hours.', 'बिजली कटौती की शिकायत दर्ज कर ली गई है। हमारी टीम 4-6 घंटे में जवाब देगी।', 'वीज खंडित झाल्याची तक्रार नोंदवली आहे. आमची टीम ४-६ तासांत प्रतिसाद देईल.'),
                actions: [{ label: 'File Power Complaint', path: '/services/electricity' }, { label: 'Track Status', path: '/track' }]
            };
        return {
            text: t('I can help with Electricity Bills, Connections, and Complaints.', 'मैं बिजली बिल भुगतान और शिकायत में मदद कर सकता हूँ।', 'मी वीज बिल भरणे आणि तक्रारींमध्ये मदत करू शकतो.'),
            actions: [{ label: 'Open Electricity Services', path: '/services/electricity' }]
        };
    }

    if (/water|pani|tanker|pipeline|sewage|tap|पानी|पाणी|जल/.test(q)) {
        if (/burst|leak|broke|emergency|फूट|गळती|लीक/.test(q))
            return {
                text: t('Pipeline burst reported. This is URGENT. Engineers dispatched in 60 mins.', 'पाइपलाइन फटने की सूचना दी गई है। यह ज़रूरी है। इंजीनियर 60 मिनट में पहुंचेंगे।', 'पाईपलाईन फुटल्याची नोंद झाली आहे. हे तातडीचे आहे. ६० मिनिटांत इंजिनिअर पोहोचतील.'),
                actions: [{ label: '🚨 Report Pipeline Burst', path: '/services/water' }]
            };
        if (/tanker|supply|shortage|टैंकर|टँकर/.test(q))
            return {
                text: t('Water tanker available. Delivery within 2 to 4 hours in most zones.', 'पानी का टैंकर उपलब्ध है। अधिकांश क्षेत्रों में 2 से 4 घंटे में डिलीवरी।', 'पाण्याचा टँकर उपलब्ध आहे. ४ तासांत २४/७ वितरण.'),
                actions: [{ label: 'Book Water Tanker', path: '/services/water' }]
            };
        return {
            text: t('I can help with Water Bills, Tanker Booking, and Pipeline Complaints.', 'मैं पानी के बिल और टैंकर बुकिंग में मदद कर सकता हूँ।', 'मी पाण्याचे बिल आणि टँकर बुकिंगमध्ये मदत करू शकतो.'),
            actions: [{ label: 'Open Water Services', path: '/services/water' }]
        };
    }

    if (/gas|lpg|cylinder|png|गैस|गॅस/.test(q)) {
        if (/leak|smell|hiss|emergency|fire|लीक|वास|आग|गळती/.test(q))
            return {
                text: t('GAS EMERGENCY. Switch OFF the gas regulator NOW and open all windows.', 'गैस आपातकाल! तुरंत गैस रेगुलेटर बंद करें और खिड़कियां खोल दें।', 'गॅस आणीबाणी! त्वरित गॅस रेग्युलेटर बंद करा आणि खिडक्या उघडा.'),
                actions: [{ label: '🚨 Report Gas Emergency NOW', path: '/services/gas' }]
            };
        return {
            text: t('I can help you book LPG Cylinders, pay PNG bills, and report gas leaks.', 'मैं आपकी एलपीजी सिलेंडर बुक करने और गैस बिल भरने में मदद कर सकता हूँ।', 'मी घरगुती गॅस सिलेंडर बुक करण्यात आणि गॅस बिल भरण्यात मदत करू शकतो.'),
            actions: [{ label: 'Open Gas Services', path: '/services/gas' }]
        };
    }

    if (/property|tax|house tax|municipal|प्रॉपर्टी|मालमत्ता|कर/.test(q))
        return {
            text: t('Property Tax payment with 15 percent early rebate is available.', 'प्रॉपर्टी टैक्स भुगतान 15% छूट के साथ उपलब्ध है।', 'मालमत्ता कर भरणे १५% सवलतीसह उपलब्ध आहे.'),
            actions: [{ label: 'Pay Property Tax', path: '/services/property' }]
        };

    if (/certificate|birth|death|marriage|trade|license|cert|प्रमाणपत्र/.test(q))
        return {
            text: t('We issue Birth, Death, Marriage Certificates, and Trade Licenses.', 'हम जन्म, मृत्यु, विवाह प्रमाणपत्र जारी करते हैं।', 'आम्ही जन्म, मृत्यू, विवाह प्रमाणपत्रे देतो.'),
            actions: [{ label: 'Apply for Certificate', path: '/services/certificates' }]
        };

    if (/waste|garbage|trash|dump|rubbish|collect|कचरा/.test(q))
        return {
            text: t('I can assist with Garbage Complaints, Bulk Pickup, and Illegal Dumping.', 'मैं कचरा शिकायत और बल्क पिकअप में सहायता कर सकता हूँ।', 'मी कचरा तक्रारी आणि उचलण्यात मदत करू शकतो.'),
            actions: [{ label: 'Waste Management Services', path: '/services/waste' }]
        };

    if (/hello|hi|namaste|hey|नमस्ते|नमस्कार/.test(q))
        return {
            text: t('Namaste! I am SUVIDHA AI, your civic services assistant. Ask me anything.', 'नमस्ते! मैं सुविधा AI हूँ। मैं आपकी कैसे मदद कर सकता हूँ?', 'नमस्कार! मी सुविधा AI आहे. मी तुमची कशी मदत करू शकतो?'),
            actions: [
                { label: '⚡ Pay Electricity', path: '/services/electricity' },
                { label: '💧 Pay Water', path: '/services/water' },
                { label: '🔥 Gas Services', path: '/services/gas' },
            ]
        };

    return {
        text: t('I understand questions about electricity, water, gas, property tax, waste, and certificates. You can also say Help to see all services.', 'मैं बिजली, पानी, गैस और नगर निगम की सेवाओं के बारे में समझता हूँ।', 'मी वीज, पाणी, गॅस आणि महानगरपालिकेच्या सेवांबद्दल समजतो.'),
        actions: [{ label: 'Browse All Services', path: '/services' }]
    };
}

// This function is replaced by the Groq API call logic within the component
// function getAIResponse(input: string): { text: string; actions?: { label: string; path: string }[] } {
//     // ... (original getAIResponse logic)
// }

export const SuvidhaAI: React.FC = () => {
    const { i18n } = useTranslation();
    const lang = i18n.language.split('-')[0]; // Extract base lang like 'en', 'hi', 'mr'

    const [isOpen, setIsOpen] = useState(false);
    const [isTyping, setIsTyping] = useState(false);
    const [isListening, setIsListening] = useState(false);
    const [voiceError, setVoiceError] = useState('');
    const [showLangMenu, setShowLangMenu] = useState(false);
    const [messages, setMessages] = useState<Message[]>([{
        id: '1',
        sender: 'ai',
        text: 'Namaste! 🙏 I am SUVIDHA AI. Ask me about electricity, water, gas, property tax, or certificates — in Hindi or English! You can also tap the 🎙️ mic to speak.',
        actions: [
            { label: '⚡ Pay Electricity Bill', path: '/services/electricity' },
            { label: '💧 Water Services', path: '/services/water' },
            { label: '🔥 Gas Services', path: '/services/gas' },
        ]
    }]);
    const [inputMsg, setInputMsg] = useState('');
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
    const navigate = useNavigate();

    useEffect(() => {
        if (isOpen) messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isOpen]);

    // Function to Speak (Text -> Voice) - adapted from new code
    const speakText = useCallback((text: string) => {
        if (!window.speechSynthesis) return;
        window.speechSynthesis.cancel();
        const utt = new SpeechSynthesisUtterance(text.replace(/[⚡💧🔥🏠📄🗑️🙏🚨🤖]/g, '')); // Strip emojis
        utt.lang = LANG_CODES[lang] || 'en-IN';
        utt.rate = 0.9;
        window.speechSynthesis.speak(utt);
    }, [lang]);

    // The "Brain" - Call Gemini API (Replacing Groq so we use local keys)
    const callAI = useCallback(async (userInput: string) => {
        setIsTyping(true);
        try {
            let aiText = '';

            if (API_KEY && API_KEY !== 'placeholder_key') {
                const genAI = new GoogleGenerativeAI(API_KEY);
                const model = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });

                const langName = LANG_NATIVE[lang] || 'English';
                const prompt = `You are SUVIDHA, a multilingual smart city kiosk assistant. 
The user is speaking to you in ${langName}. 
YOU MUST REPLY ONLY IN ${langName} natively. Do not use English script if the language is Hindi or Marathi.
Keep your answers helpful, polite, and very short (1-2 sentences max). Do not use markdown or emojis since this will be spoken out loud.
User says: "${userInput}"`;

                const result = await model.generateContent(prompt);
                aiText = result.response.text().trim();

                setMessages(prev => [...prev, {
                    id: (Date.now() + 1).toString(),
                    sender: 'ai',
                    text: aiText
                }]);

                speakText(aiText);
            } else {
                throw new Error("No Gemini API Key found");
            }

        } catch (error) {
            console.warn("Falling back to local AI Brain:", error);
            // Fallback to our rock-solid keyword brain!
            const localResponse = getAIResponse(userInput, lang);

            setMessages(prev => [...prev, {
                id: (Date.now() + 1).toString(),
                sender: 'ai',
                text: localResponse.text,
                actions: localResponse.actions
            }]);

            speakText(localResponse.text);
        } finally {
            setIsTyping(false);
        }
    }, [lang, speakText]);

    const handleSend = useCallback((text?: string) => {
        const msgText = (text || inputMsg).trim();
        if (!msgText) return;
        setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'user', text: msgText }]);
        setInputMsg('');
        callAI(msgText); // Send user input to the AI
    }, [inputMsg, callAI]);

    const handleActionClick = (path: string) => {
        setIsOpen(false);
        navigate(path);
    };

    const startListening = useCallback(() => {
        const SpeechRec = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (!SpeechRec) {
            setVoiceError('Voice input not supported. Please use Google Chrome.');
            setTimeout(() => setVoiceError(''), 4000);
            return;
        }
        if (recognitionRef.current) recognitionRef.current.abort();

        const recognition = new SpeechRec();
        recognitionRef.current = recognition;
        recognition.lang = LANG_CODES[lang] || 'en-IN';
        recognition.continuous = false;
        recognition.interimResults = true;
        recognition.maxAlternatives = 1;

        recognition.onstart = () => { setIsListening(true); setVoiceError(''); setInputMsg(''); };

        recognition.onresult = (event: SpeechRecognitionEvent) => {
            const transcript = Array.from(event.results as any[]).map((r: any) => r[0].transcript).join('');
            setInputMsg(transcript);
            if (event.results[event.results.length - 1].isFinal) {
                setIsListening(false);
                if (transcript.trim()) handleSend(transcript.trim());
            }
        };

        recognition.onerror = (event: SpeechRecognitionErrorEvent) => {
            setIsListening(false);
            const msgs: Record<string, string> = {
                'no-speech': 'No speech detected. Please speak clearly and try again.',
                'not-allowed': 'Microphone permission denied. Allow mic access in your browser settings and reload.',
                'network': 'Network error with voice. Please check your connection.',
            };
            setVoiceError(msgs[event.error] || `Voice error: ${event.error}. Please type your query.`);
            setTimeout(() => setVoiceError(''), 5000);
        };

        recognition.onend = () => setIsListening(false);

        try { recognition.start(); } catch {
            setVoiceError('Could not start voice recognition. Please try again.');
            setIsListening(false);
        }
    }, [lang, handleSend]);

    const stopListening = () => { recognitionRef.current?.stop(); setIsListening(false); };
    const toggleVoice = () => isListening ? stopListening() : startListening();

    return (
        <>
            <AnimatePresence>
                {!isOpen && (
                    <motion.button
                        initial={{ scale: 0, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0, opacity: 0 }}
                        onClick={() => setIsOpen(true)}
                        whileHover={{ scale: 1.1, rotate: 8 }} whileTap={{ scale: 0.95 }}
                        className="fixed bottom-28 right-6 z-50 bg-gradient-to-br from-navy-900 to-saffron-500 p-4 rounded-full shadow-[0_6px_30px_rgba(0,0,0,0.4)] text-white"
                    >
                        <div className="relative">
                            <Bot size={32} />
                            <div className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-green-400 rounded-full border-2 border-white animate-pulse" />
                        </div>
                    </motion.button>
                )}

                {isOpen && (
                    <motion.div
                        initial={{ opacity: 0, y: 40, scale: 0.92, originX: 1, originY: 1 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 40, scale: 0.92 }}
                        className="fixed bottom-[96px] right-6 w-[418px] h-[640px] bg-white rounded-3xl shadow-[0_20px_70px_rgba(0,0,0,0.4)] border border-gray-100 flex flex-col z-50 overflow-hidden"
                    >
                        {/* Header */}
                        <div className="bg-gradient-to-r from-navy-900 to-navy-800 text-white p-5 flex items-center justify-between flex-shrink-0">
                            <div className="flex items-center gap-3">
                                <div className="bg-saffron-500/25 border border-saffron-400/40 p-2 rounded-xl">
                                    <Bot size={22} className="text-saffron-300" />
                                </div>
                                <div>
                                    <h3 className="font-bold text-lg leading-none">SUVIDHA AI</h3>
                                    <p className="text-xs text-white/60 flex items-center gap-1.5 mt-0.5">
                                        <span className="w-2 h-2 bg-green-400 rounded-full animate-pulse inline-block" />
                                        Civic Assistant • Online
                                    </p>
                                </div>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="relative">
                                    <button onClick={() => setShowLangMenu(v => !v)}
                                        className="flex items-center gap-1.5 bg-white/15 hover:bg-white/25 border border-white/20 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all">
                                        <Globe size={13} />
                                        {LANG_NATIVE[lang]}
                                    </button>
                                    <AnimatePresence>
                                        {showLangMenu && (
                                            <motion.div
                                                initial={{ opacity: 0, y: -5, scale: 0.95 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0 }}
                                                className="absolute right-0 top-10 w-44 bg-white rounded-2xl shadow-2xl border border-gray-100 overflow-hidden z-50"
                                            >
                                                {Object.entries(LANG_NATIVE).map(([code, native]) => (
                                                    <button key={code} onClick={() => { i18n.changeLanguage(code); setShowLangMenu(false); }}
                                                        className={`w-full text-left px-4 py-2.5 text-sm font-medium transition-colors flex justify-between ${lang === code ? 'bg-navy-700 text-white' : 'text-gray-800 hover:bg-gray-50'}`}>
                                                        <span>{native}</span>
                                                        <span className="opacity-50 text-xs">{LANG_LABELS[code]}</span>
                                                    </button>
                                                ))}
                                            </motion.div>
                                        )}
                                    </AnimatePresence>
                                </div>
                                <button onClick={() => setIsOpen(false)} className="p-1.5 hover:bg-white/15 rounded-full transition-colors">
                                    <X size={22} />
                                </button>
                            </div>
                        </div>

                        {/* Messages */}
                        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                            {messages.map((msg) => (
                                <motion.div key={msg.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                                    className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'} gap-2`}>
                                    {msg.sender === 'ai' && (
                                        <div className="w-8 h-8 rounded-full bg-navy-800 flex items-center justify-center flex-shrink-0 mt-1">
                                            <Bot size={16} className="text-saffron-300" />
                                        </div>
                                    )}
                                    <div className="max-w-[82%]">
                                        <div className={`rounded-2xl p-3.5 text-sm leading-relaxed whitespace-pre-wrap shadow-sm ${msg.sender === 'user'
                                            ? 'bg-navy-700 text-white rounded-tr-sm'
                                            : 'bg-white border border-gray-200 text-gray-900 rounded-tl-sm'}`}>
                                            {msg.text}
                                            {msg.sender === 'ai' && (
                                                <button onClick={() => speakText(msg.text)} title="Read aloud"
                                                    className="mt-2 text-gray-300 hover:text-navy-500 block transition-colors">
                                                    <Volume2 size={14} />
                                                </button>
                                            )}
                                        </div>
                                        {msg.actions && (
                                            <div className="mt-2 space-y-1.5">
                                                {msg.actions.map(a => (
                                                    <button key={a.path} onClick={() => handleActionClick(a.path)}
                                                        className="flex items-center justify-between gap-2 w-full px-4 py-2.5 bg-navy-800 hover:bg-navy-700 text-white text-sm font-semibold rounded-xl transition-colors">
                                                        <span>{a.label}</span><ChevronRight size={15} />
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </motion.div>
                            ))}

                            {isTyping && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex gap-2">
                                    <div className="w-8 h-8 rounded-full bg-navy-800 flex items-center justify-center flex-shrink-0">
                                        <Bot size={16} className="text-saffron-300" />
                                    </div>
                                    <div className="bg-white border border-gray-200 rounded-2xl rounded-tl-sm p-3.5 flex items-center gap-1.5 shadow-sm">
                                        {[0, 1, 2].map(i => (
                                            <motion.div key={i} className="w-2 h-2 bg-saffron-400 rounded-full"
                                                animate={{ y: [0, -5, 0] }} transition={{ repeat: Infinity, duration: 0.7, delay: i * 0.18 }} />
                                        ))}
                                    </div>
                                </motion.div>
                            )}

                            {isListening && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center">
                                    <div className="bg-red-50 border-2 border-red-300 rounded-2xl px-5 py-3 text-red-700 font-semibold text-sm flex items-center gap-3">
                                        <motion.div className="w-3 h-3 bg-red-500 rounded-full"
                                            animate={{ scale: [1, 1.6, 1] }} transition={{ repeat: Infinity, duration: 0.8 }} />
                                        Listening in {LANG_LABELS[lang]}… speak clearly
                                        <button onClick={stopListening} className="ml-1 text-red-400 hover:text-red-600"><X size={16} /></button>
                                    </div>
                                </motion.div>
                            )}

                            {voiceError && (
                                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex justify-center">
                                    <div className="bg-orange-50 border border-orange-300 rounded-xl px-4 py-2.5 text-orange-700 text-xs flex items-center gap-2 max-w-[90%] text-center">
                                        <MicOff size={16} className="flex-shrink-0" />
                                        {voiceError}
                                    </div>
                                </motion.div>
                            )}

                            <div ref={messagesEndRef} />
                        </div>

                        {/* Quick chips */}
                        <div className="px-4 py-2 bg-white border-t border-gray-100 overflow-x-auto flex-shrink-0">
                            <div className="flex gap-2 min-w-max">
                                {['Pay electricity bill', 'Book gas cylinder', 'Track application', 'Water tanker', 'Gas leak'].map(q => (
                                    <button key={q} onClick={() => handleSend(q)}
                                        className="whitespace-nowrap px-3 py-1.5 bg-navy-50 hover:bg-navy-100 text-navy-800 text-xs font-semibold rounded-full border border-navy-200 transition-colors flex-shrink-0">
                                        {q}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* Input row */}
                        <div className="p-4 bg-white border-t border-gray-200 flex-shrink-0">
                            <div className="flex items-center gap-2">
                                <button onClick={toggleVoice}
                                    title={isListening ? 'Stop' : `Speak in ${LANG_LABELS[lang]}`}
                                    className={`p-3 rounded-full flex-shrink-0 transition-all ${isListening
                                        ? 'bg-red-500 text-white shadow-lg scale-110 ring-4 ring-red-300'
                                        : 'bg-gray-100 text-navy-700 hover:bg-gray-200 hover:scale-105'}`}>
                                    {isListening ? <MicOff size={20} /> : <Mic size={20} />}
                                </button>
                                <div className="flex-1 flex items-center bg-gray-100 border-2 border-gray-200 rounded-2xl overflow-hidden focus-within:border-saffron-400 focus-within:bg-white transition-all">
                                    <input
                                        type="text" value={inputMsg} onChange={e => setInputMsg(e.target.value)}
                                        onKeyDown={e => e.key === 'Enter' && handleSend()}
                                        placeholder={`Type or speak in ${LANG_LABELS[lang]}...`}
                                        className="flex-1 py-3 px-4 bg-transparent outline-none text-gray-900 text-sm placeholder-gray-400"
                                    />
                                    <button onClick={() => handleSend()} disabled={!inputMsg.trim()}
                                        className="p-3 text-saffron-500 hover:text-saffron-600 disabled:text-gray-300 transition-colors flex-shrink-0">
                                        <Send size={20} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    </motion.div>
                )}
            </AnimatePresence>
        </>
    );
};
