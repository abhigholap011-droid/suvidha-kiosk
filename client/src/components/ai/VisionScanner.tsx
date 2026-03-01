import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, ScanLine, Loader2 } from 'lucide-react';
import { GoogleGenerativeAI } from '@google/generative-ai';

interface VisionScannerProps {
    isOpen: boolean;
    onClose: () => void;
    onScan: (data: { consumerNumber: string; amount: number }) => void;
    type: 'electricity' | 'gas' | 'water';
}

const VisionScanner: React.FC<VisionScannerProps> = ({ isOpen, onClose, onScan, type }) => {
    const webcamRef = useRef<Webcam>(null);
    const [isScanning, setIsScanning] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const capture = useCallback(async () => {
        const imageSrc = webcamRef.current?.getScreenshot();
        if (!imageSrc) return;

        setIsScanning(true);
        setError(null);

        try {
            const apiKey = import.meta.env.VITE_GEMINI_API_KEY;
            if (!apiKey) throw new Error('API key not found');
            const genAI = new GoogleGenerativeAI(apiKey);
            const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });

            const typeNames = { electricity: 'Electricity', gas: 'Gas', water: 'Water' };
            const prompt = `This is an Indian ${typeNames[type]} utility bill. Extract the Consumer Number (or Account Number/Connection ID) and Total Amount Due. Return ONLY valid JSON exactly like this: {"consumerNumber": "123456789", "amount": 1500}. Do NOT include markdown blocks or any other text.`;

            const result = await model.generateContent([
                prompt,
                { inlineData: { data: imageSrc.split(',')[1], mimeType: 'image/jpeg' } }
            ]);

            const text = result.response.text().replace(/```json/g, '').replace(/```/g, '').trim();
            const data = JSON.parse(text);

            if (data.consumerNumber) {
                onScan({ consumerNumber: String(data.consumerNumber), amount: Number(data.amount) || 0 });
                onClose();
            } else {
                setError('Could not read bill details. Please try again.');
            }
        } catch (err: any) {
            console.error('Vision Error:', err);
            setError(err.message || 'Failed to scan bill');
        } finally {
            setIsScanning(false);
        }
    }, [webcamRef, onScan, onClose, type]);

    return (
        <AnimatePresence>
            {isOpen && (
                <motion.div
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                    className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4"
                >
                    <motion.div
                        initial={{ scale: 0.9, y: 20 }} animate={{ scale: 1, y: 0 }} exit={{ scale: 0.9, y: 20 }}
                        className="bg-navy-900 rounded-3xl overflow-hidden shadow-2xl border border-white/10 w-full max-w-md relative"
                    >
                        {/* Header */}
                        <div className="flex items-center justify-between p-4 border-b border-white/10">
                            <div className="flex items-center gap-2 text-white">
                                <ScanLine className="text-blue-400" size={20} />
                                <h3 className="font-bold">AI Bill Scanner</h3>
                            </div>
                            <button onClick={onClose} disabled={isScanning} className="p-2 bg-white/10 rounded-full text-white/70 hover:text-white transition-colors">
                                <X size={20} />
                            </button>
                        </div>

                        {/* Scanner Area */}
                        <div className="relative aspect-[3/4] bg-black">
                            <Webcam
                                audio={false}
                                ref={webcamRef}
                                screenshotFormat="image/jpeg"
                                videoConstraints={{ facingMode: 'environment' }}
                                className="w-full h-full object-cover"
                            />

                            {/* Overlay Frame */}
                            <div className="absolute inset-0 pointer-events-none p-8 flex flex-col items-center justify-center">
                                <div className="w-full h-2/3 border-2 border-white/30 rounded-2xl relative">
                                    <div className="absolute top-0 left-0 w-8 h-8 border-t-2 border-l-2 border-blue-400 rounded-tl-2xl -translate-x-[2px] -translate-y-[2px]" />
                                    <div className="absolute top-0 right-0 w-8 h-8 border-t-2 border-r-2 border-blue-400 rounded-tr-2xl translate-x-[2px] -translate-y-[2px]" />
                                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-2 border-l-2 border-blue-400 rounded-bl-2xl -translate-x-[2px] translate-y-[2px]" />
                                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-2 border-r-2 border-blue-400 rounded-br-2xl translate-x-[2px] translate-y-[2px]" />
                                    {isScanning && (
                                        <motion.div
                                            animate={{ y: ['0%', '100%', '0%'] }}
                                            transition={{ duration: 2, repeat: Infinity, ease: 'linear' }}
                                            className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent opacity-50 shadow-[0_0_15px_rgba(96,165,250,0.8)]"
                                        />
                                    )}
                                </div>
                                <p className="text-white/80 font-medium text-sm mt-4 text-center bg-black/40 px-3 py-1 rounded-lg backdrop-blur">
                                    Align bill inside the frame
                                </p>
                            </div>

                            {/* Scanning State */}
                            {isScanning && (
                                <div className="absolute inset-0 bg-navy-900/80 backdrop-blur-sm flex flex-col items-center justify-center">
                                    <Loader2 className="animate-spin text-blue-400 mb-4" size={40} />
                                    <p className="text-white font-medium text-lg">Analyzing Bill...</p>
                                    <p className="text-blue-200 text-sm mt-1">Extracting details via Gemini AI</p>
                                </div>
                            )}

                            {/* Error State */}
                            {error && !isScanning && (
                                <div className="absolute inset-x-4 bottom-24 bg-red-500/90 text-white p-3 rounded-xl border border-red-400 shadow-xl backdrop-blur-md text-sm text-center">
                                    {error}
                                </div>
                            )}
                        </div>

                        {/* Controls */}
                        <div className="p-6 bg-navy-800">
                            <motion.button
                                whileHover={{ scale: 1.02 }}
                                whileTap={{ scale: 0.98 }}
                                onClick={capture}
                                disabled={isScanning}
                                className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-blue-500 to-indigo-600 text-white font-bold py-4 rounded-xl shadow-lg border border-blue-400/50 disabled:opacity-50"
                            >
                                <Camera size={20} />
                                Capture & Scan
                            </motion.button>
                        </div>
                    </motion.div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default VisionScanner;
