import React, { useRef, useState, useCallback } from 'react';
import Webcam from 'react-webcam';
import { motion, AnimatePresence } from 'framer-motion';
import { Camera, X, CheckCircle2, Loader2 } from 'lucide-react';


interface PhotoEvidenceCaptureProps {
    isOpen: boolean;
    onClose: () => void;
    onCapture: (imageFile: Blob) => void;
}

const PhotoEvidenceCapture: React.FC<PhotoEvidenceCaptureProps> = ({ isOpen, onClose, onCapture }) => {
    const webcamRef = useRef<Webcam>(null);
    const [imageSrc, setImageSrc] = useState<string | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);

    const capture = useCallback(() => {
        const imageBase64 = webcamRef.current?.getScreenshot();
        if (imageBase64) {
            setImageSrc(imageBase64);
        }
    }, [webcamRef]);

    const retake = () => {
        setImageSrc(null);
    };

    const confirmCapture = async () => {
        if (!imageSrc) return;
        setIsProcessing(true);
        try {
            // Convert Base64 to Blob
            const res = await fetch(imageSrc);
            const blob = await res.blob();
            onCapture(blob); // Pass back the blob for form submission / API payload
            setTimeout(() => {
                setIsProcessing(false);
                onClose();
                setImageSrc(null);
            }, 500);
        } catch (error) {
            console.error("Error creating blob:", error);
            setIsProcessing(false);
        }
    };

    return (
        <AnimatePresence>
            {isOpen && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                        className="absolute inset-0 bg-navy-950/80 backdrop-blur-sm"
                        onClick={onClose}
                    />

                    <motion.div initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}
                        className="relative bg-white rounded-3xl shadow-2xl overflow-hidden w-full max-w-lg z-10 border border-gray-100">
                        {/* Header */}
                        <div className="px-6 py-4 flex items-center justify-between border-b border-gray-100">
                            <div className="flex items-center gap-2 text-navy-900">
                                <Camera size={24} className="text-saffron-500" />
                                <h3 className="font-bold text-lg">Capture Evidence</h3>
                            </div>
                            <button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors">
                                <X size={20} className="text-gray-500" />
                            </button>
                        </div>

                        {/* Scanner / Result Body */}
                        <div className="p-6">
                            {!imageSrc ? (
                                <div className="space-y-6">
                                    <div className="relative rounded-2xl overflow-hidden bg-gray-900 aspect-video shadow-inner">
                                        <Webcam
                                            audio={false}
                                            ref={webcamRef}
                                            screenshotFormat="image/jpeg"
                                            videoConstraints={{ facingMode: "environment" }}
                                            className="w-full h-full object-cover"
                                        />
                                        <div className="absolute inset-0 pointer-events-none border-2 border-saffron-500/50 rounded-2xl p-4">
                                            <div className="w-full h-full border-2 border-dashed border-white/40 rounded-xl" />
                                        </div>
                                    </div>

                                    <button onClick={capture}
                                        className="w-full bg-saffron-500 hover:bg-saffron-600 text-white rounded-2xl py-5 font-bold text-lg flex items-center justify-center gap-2 transition-colors shadow-lg">
                                        <Camera size={24} />
                                        Capture Photo
                                    </button>
                                </div>
                            ) : (
                                <div className="space-y-6 text-center">
                                    <h4 className="font-bold text-green-600 flex items-center justify-center gap-2 text-xl">
                                        <CheckCircle2 size={24} />
                                        Photo Captured!
                                    </h4>

                                    <div className="relative rounded-2xl overflow-hidden border-2 border-green-200">
                                        <img src={imageSrc} alt="Captured evidence" className="w-full aspect-video object-cover" />
                                    </div>

                                    <div className="flex gap-4">
                                        <button onClick={retake} disabled={isProcessing} className="flex-1 border-2 border-gray-200 text-gray-600 hover:bg-gray-50 py-4 rounded-xl font-bold transition-colors">
                                            Retake
                                        </button>
                                        <button onClick={confirmCapture} disabled={isProcessing} className="flex-1 bg-green-600 hover:bg-green-700 text-white py-4 rounded-xl font-bold transition-colors shadow-lg flex items-center justify-center gap-2">
                                            {isProcessing ? <Loader2 className="animate-spin" /> : 'Confirm & Use'}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};

export default PhotoEvidenceCapture;
