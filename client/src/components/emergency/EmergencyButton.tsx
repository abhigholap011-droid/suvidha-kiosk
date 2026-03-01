import React, { useState } from 'react';
import { PhoneCall, X, AlertTriangle, ShieldAlert } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface Props {
    className?: string;
}

export const EmergencyButton: React.FC<Props> = ({ className = '' }) => {
    const [isOpen, setIsOpen] = useState(false);

    const emergencies = [
        { label: 'Police', number: '100', color: 'bg-blue-500' },
        { label: 'Ambulance', number: '108', color: 'bg-green-500' },
        { label: 'Fire', number: '101', color: 'bg-orange-500' },
        { label: 'Women Helpline', number: '1091', color: 'bg-pink-500' },
        { label: 'General Emergency', number: '112', color: 'bg-red-500' }
    ];

    return (
        <>
            <motion.button
                onClick={() => setIsOpen(true)}
                className={`bg-red-500 hover:bg-red-600 text-white font-bold p-4 rounded-[20px] shadow-[0_10px_30px_rgba(239,68,68,0.5)] flex items-center justify-center transition-all ${className}`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                animate={{
                    boxShadow: [
                        '0 0 0 0 rgba(239, 68, 68, 0)',
                        '0 0 0 15px rgba(239, 68, 68, 0.3)',
                        '0 0 0 0 rgba(239, 68, 68, 0)',
                    ]
                } as any}
                transition={{ repeat: Infinity, duration: 2 }}
                title="Emergency SOS"
            >
                <div className="flex flex-col items-center">
                    <ShieldAlert size={26} className="mb-0.5" />
                    <span className="text-[10px] font-black tracking-widest uppercase">SOS</span>
                </div>
            </motion.button>

            <AnimatePresence>
                {isOpen && (
                    <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setIsOpen(false)}
                            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.9, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9, y: 20 }}
                            className="relative bg-white rounded-[2rem] w-full max-w-sm shadow-2xl overflow-hidden border border-red-100"
                        >
                            <div className="bg-red-500 p-6 text-white text-center relative overflow-hidden">
                                <div className="absolute inset-0 opacity-20" style={{ backgroundImage: 'repeating-linear-gradient(45deg, #000 0, #000 2px, transparent 2px, transparent 8px)', backgroundSize: '11px 11px' }} />
                                <div className="relative z-10">
                                    <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-3 backdrop-blur-md border border-white/30">
                                        <AlertTriangle size={32} className="text-white drop-shadow-md" />
                                    </div>
                                    <h2 className="text-2xl font-black tracking-tight">EMERGENCY SOS</h2>
                                    <p className="text-red-100 text-sm font-medium mt-1 uppercase tracking-widest">Tap to call immediately</p>
                                </div>
                                <button onClick={() => setIsOpen(false)} className="absolute top-4 right-4 p-2 bg-black/10 hover:bg-black/20 rounded-full transition-colors z-20">
                                    <X size={20} />
                                </button>
                            </div>

                            <div className="p-4 space-y-3">
                                {emergencies.map((em) => (
                                    <a
                                        key={em.number}
                                        href={`tel:${em.number}`}
                                        className="flex items-center justify-between p-4 rounded-2xl border-2 border-gray-100 hover:border-red-200 hover:bg-red-50 transition-all text-navy-900 group"
                                    >
                                        <div className="flex items-center gap-4">
                                            <div className={`w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold shadow-md ${em.color}`}>
                                                <PhoneCall size={20} />
                                            </div>
                                            <div>
                                                <p className="font-bold text-lg">{em.label}</p>
                                                <p className="text-sm font-semibold text-gray-500">Fast Response</p>
                                            </div>
                                        </div>
                                        <div className="bg-gray-100 group-hover:bg-white px-4 py-2 rounded-xl text-lg font-black tracking-widest">
                                            {em.number}
                                        </div>
                                    </a>
                                ))}
                            </div>

                            <div className="p-4 bg-gray-50 border-t border-gray-100 text-center">
                                <p className="text-xs font-semibold text-gray-400">Your location is shared automatically with operators when using SOS from this kiosk.</p>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </>
    );
};
