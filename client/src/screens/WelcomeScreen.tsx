import React, { useCallback, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { useKioskStore } from '../stores/kioskStore';
import { EmergencyButton } from '../components/emergency/EmergencyButton';
import { AnnouncementTicker } from '../components/ui/AnnouncementTicker';

function useClock() {
    const [time, setTime] = useState('');
    const [date, setDate] = useState('');

    useEffect(() => {
        const updateTime = () => {
            const now = new Date();
            setTime(now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', hour12: false }));
            setDate(now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' }));
        };
        updateTime();
        const interval = setInterval(updateTime, 1000);
        return () => clearInterval(interval);
    }, []);

    return { time, date };
}

// Minimal mocked components for ParticleCanvas and AshokaChakra 
const ParticleCanvas: React.FC<{ count: number; colors: string[] }> = () => (
    <div className="absolute inset-0 z-0 bg-gradient-hero" />
);

const AshokaChakra: React.FC<{ className?: string }> = ({ className }) => (
    <img src="https://upload.wikimedia.org/wikipedia/commons/1/17/Ashoka_Chakra.svg" alt="Ashoka Chakra" className={className} />
);



export const WelcomeScreen: React.FC = () => {
    const navigate = useNavigate();
    const { kioskInfo, announcements } = useKioskStore();
    const { time, date } = useClock();


    const handleTouch = useCallback(() => {
        navigate('/language');
    }, [navigate]);

    return (
        <div
            className="welcome-screen h-screen w-full relative select-none"
            onClick={handleTouch}
            onTouchStart={handleTouch}
        >
            <div className="absolute inset-0 bg-gradient-hero overflow-hidden">
                <ParticleCanvas count={60} colors={['#2040B8', '#FF9933', '#138808']} />
                <AshokaChakra className="absolute inset-0 m-auto opacity-10 w-[600px] animate-[chakra-spin_120s_linear_infinite]" />
                <div className="absolute inset-0 opacity-5 bg-[url('https://www.transparenttextures.com/patterns/stardust.png')]" />
            </div>

            <div className="absolute top-0 left-0 right-0 flex h-2 z-10">
                <div className="flex-1 bg-saffron-400" />
                <div className="flex-1 bg-white" />
                <div className="flex-1 bg-green-500" />
            </div>

            <motion.header
                className="absolute top-8 left-0 right-0 flex justify-between px-12 z-10"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 }}
            >
                <div className="text-white/60 text-sm font-mono tracking-wide">
                    <div className="text-white text-xl font-semibold mb-1">{kioskInfo?.displayName}</div>
                    <div>{kioskInfo?.location}, {kioskInfo?.ward}</div>
                    <div>ID: {kioskInfo?.kioskCode}</div>
                </div>
                <div className="text-right text-white">
                    <div className="text-6xl font-mono font-light tracking-tight">{time}</div>
                    <div className="text-white/80 mt-2 font-medium">{date}</div>
                </div>
            </motion.header>

            <div className="relative z-10 flex flex-col items-center justify-center h-full text-white text-center px-8">

                <motion.div
                    initial={{ scale: 0, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    transition={{ type: 'spring', duration: 0.8 }}
                >
                    <img
                        src="https://upload.wikimedia.org/wikipedia/commons/5/55/Emblem_of_India.svg"
                        alt="Government of India"
                        className="w-28 h-auto mb-8 drop-shadow-[0_4px_12px_rgba(0,0,0,0.4)] brightness-0 invert"
                    />
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4, duration: 0.7 }}
                    className="mb-12"
                >
                    <h1 className="text-[96px] font-display mb-2 tracking-wide leading-none text-transparent bg-clip-text bg-gradient-to-b from-white to-white/80 drop-shadow-lg">
                        सुविधा
                    </h1>
                    <h2 className="text-4xl font-heading text-saffron-300 font-bold mb-4 tracking-widest drop-shadow">SUVIDHA</h2>
                    <p className="text-2xl text-white/90 max-w-2xl mx-auto font-medium">
                        Smart Urban Vikas Digital Helpdesk Assistant
                    </p>
                    <p className="text-lg text-white/70 mt-3 font-medium">
                        नागरिक सेवाओं का आपका डिजिटल केंद्र
                    </p>
                </motion.div>

                {/* Feature Highlights */}
                <motion.div
                    className="flex flex-wrap justify-center gap-5 mb-10 max-w-4xl"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.8 }}
                >
                    {[
                        { value: '50+', label: 'Digital Services', labelHi: 'डिजिटल सेवाएं', emoji: '🏛️' },
                        { value: '1.2M+', label: 'Citizens Served', labelHi: 'नागरिक सेवित', emoji: '👥' },
                        { value: '24×7', label: 'Always Available', labelHi: 'हमेशा उपलब्ध', emoji: '⚡' },
                    ].map((stat, i) => (
                        <motion.div
                            key={stat.label}
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 1 + i * 0.15 }}
                            className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl px-8 py-5 flex items-center gap-4 shadow-lg hover:bg-white/15 transition-colors"
                        >
                            <span className="text-3xl">{stat.emoji}</span>
                            <div>
                                <div className="text-white font-bold text-2xl tracking-tight">{stat.value}</div>
                                <div className="text-white/70 text-sm font-medium">{stat.label}</div>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Benefit tags */}
                <motion.div
                    className="flex flex-wrap justify-center gap-3 mb-14"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1.3 }}
                >
                    {['💡 Bill Payments', '📜 Certificates', '🏠 Property Tax', '🚰 Water & Gas', '📍 Track Applications', '🤖 AI Assistant'].map(tag => (
                        <span key={tag} className="bg-white/5 border border-white/10 text-white/80 text-sm font-medium px-4 py-2 rounded-full backdrop-blur-sm">
                            {tag}
                        </span>
                    ))}
                </motion.div>

                <motion.button
                    className="bg-gradient-to-r from-saffron-500 to-saffron-600 hover:from-saffron-400 hover:to-saffron-500 text-white px-16 py-6 rounded-full shadow-[0_10px_40px_rgba(255,153,51,0.4)] border border-saffron-400/50"
                    animate={{
                        scale: [1, 1.05, 1],
                        boxShadow: [
                            '0 10px 40px rgba(255,153,51,0.4)',
                            '0 10px 60px rgba(255,153,51,0.7)',
                            '0 10px 40px rgba(255,153,51,0.4)',
                        ]
                    } as any}
                    transition={{ repeat: Infinity, duration: 2.5 }}
                    onClick={handleTouch}
                >
                    <span className="text-3xl font-bold block mb-2 font-heading">स्पर्श करें / Touch to Begin</span>
                    <span className="text-white/80 text-lg font-medium block">
                        किसी भी भाषा में उपलब्ध • Available in 22 Languages
                    </span>
                </motion.button>
            </div>

            <AnnouncementTicker
                announcements={announcements}
                className="absolute bottom-0 left-0 right-0"
            />

            <EmergencyButton className="absolute bottom-16 right-8" />

            <div className="absolute bottom-16 left-8 text-white/80 text-lg font-medium bg-navy-900/50 px-4 py-2 rounded-lg backdrop-blur-sm border border-white/10">
                <span>सहायता Help: </span>
                <span className="font-mono text-white text-xl ml-2">1800-XXX-XXXX</span>
                <span className="ml-4 text-green-400">• 24/7 ONLINE</span>
            </div>
        </div>
    );
};
