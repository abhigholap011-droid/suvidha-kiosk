import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Trash2, Truck, PackageX, AlertCircle, CheckCircle, Loader, Camera } from 'lucide-react';
import PhotoEvidenceCapture from '../../components/PhotoEvidenceCapture';
import { useGamificationStore } from '../../stores/gamificationStore';

const WASTE_SERVICES = [
    { id: 'garbage_complaint', label: 'Garbage Not Collected', labelHi: 'कचरा नहीं उठाया', icon: Trash2, color: 'bg-green-600' },
    { id: 'bulk_pickup', label: 'Bulk Waste Pickup', labelHi: 'थोक कचरा उठाना', icon: Truck, color: 'bg-orange-500' },
    { id: 'illegal_dumping', label: 'Report Illegal Dumping', labelHi: 'अवैध डंपिंग की सूचना', icon: AlertCircle, color: 'bg-red-500' },
    { id: 'segregation', label: 'Dry/Wet Waste Pickup', labelHi: 'सूखा/गीला कचरा संग्रह', icon: PackageX, color: 'bg-teal-600' },
];

type Step = 'select' | 'form' | 'success';

export const WasteHub: React.FC = () => {
    const navigate = useNavigate();
    const [selectedService, setSelectedService] = useState<string | null>(null);
    const [step, setStep] = useState<Step>('select');
    const [address, setAddress] = useState('');
    const [description, setDescription] = useState('');
    const [selectedDate, setSelectedDate] = useState('');
    const [bulkType, setBulkType] = useState('');
    const [loading, setLoading] = useState(false);
    const [showScanner, setShowScanner] = useState(false);
    const [evidenceBlob, setEvidenceBlob] = useState<Blob | null>(null);
    const addPoints = useGamificationStore(state => state.addPoints);

    // Mock API Gateway Payload
    const uploadEvidence = async () => {
        if (!evidenceBlob) return;
        const formData = new FormData();
        formData.append("photo", evidenceBlob);
        formData.append("category", selectedService || 'waste');
        formData.append("lat", '19.0760'); // Mock kiosk loc

        // Simulating fetch('https://api.suvidha.gov/tickets/report', ...)
        console.log("Mocking Gateway Submittion:", formData);
    };

    const handleSubmit = async () => {
        setLoading(true);
        if (evidenceBlob) {
            await uploadEvidence();
        }
        setTimeout(() => {
            setLoading(false);
            addPoints(200, 'Civic Issue Reported');
            setStep('success');
        }, 1500);
    };

    const handleReset = () => {
        setSelectedService(null);
        setStep('select');
        setAddress('');
        setDescription('');
        setSelectedDate('');
        setBulkType('');
    };

    if (step === 'success') {
        return (
            <div className="min-h-screen bg-navy-50 flex items-center justify-center p-8">
                <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-3xl p-16 shadow-xl text-center max-w-xl w-full">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}
                        className="w-28 h-28 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8">
                        <CheckCircle size={64} className="text-green-500" />
                    </motion.div>
                    <h2 className="text-4xl font-display font-bold text-navy-900 mb-2">Request Submitted!</h2>
                    <p className="text-xl text-gray-500 mb-6">अनुरोध सफलतापूर्वक जमा</p>
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-5 mb-8">
                        <p className="font-mono text-green-800 font-bold text-lg">WASTE{Date.now()}</p>
                        <p className="text-green-600 text-sm mt-1">Save this reference number</p>
                        <p className="text-green-600 text-sm mt-1">Expected action within 24-48 hours</p>
                    </div>
                    <button onClick={handleReset} className="w-full bg-green-600 text-white py-5 rounded-2xl text-xl font-bold hover:bg-green-700 transition-colors">
                        Back to Waste Services
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-navy-50">
            <header className="bg-green-700 text-white p-8 rounded-b-[40px] shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
                <div className="relative z-10 flex items-center justify-between">
                    <button onClick={() => step !== 'select' ? handleReset() : navigate(-1)}
                        className="flex items-center gap-2 bg-white/20 hover:bg-white/30 p-4 rounded-xl border border-white/20 transition-colors">
                        <ChevronLeft size={32} /><span className="text-xl font-medium">Back / वापस</span>
                    </button>
                    <div className="flex items-center gap-6">
                        <div className="bg-white/20 p-4 rounded-2xl border border-white/30">
                            <Trash2 size={48} className="text-white" />
                        </div>
                        <div className="text-right">
                            <h1 className="text-5xl font-display mb-1">Waste Management</h1>
                            <p className="text-2xl text-white/80">कचरा प्रबंधन</p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-6xl mx-auto p-10">
                <AnimatePresence mode="wait">

                    {step === 'select' && (
                        <motion.div key="select" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            className="grid grid-cols-2 gap-8 mt-4">
                            <div className="col-span-2 mb-2">
                                <h2 className="text-3xl font-bold text-navy-900 border-b-2 border-grey-200 pb-4">Select a Service / सेवा चुनें</h2>
                            </div>
                            {WASTE_SERVICES.map((service, idx) => {
                                const Icon = service.icon;
                                return (
                                    <motion.button key={service.id}
                                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08 }}
                                        whileHover={{ scale: 1.03, y: -4 } as any} whileTap={{ scale: 0.97 }}
                                        onClick={() => { setSelectedService(service.id); setStep('form'); }}
                                        className="bg-white p-8 rounded-[28px] shadow-md border-2 border-transparent hover:border-green-400 flex items-center gap-5 group text-left transition-all">
                                        <div className={`${service.color} p-4 rounded-xl text-white shadow-md`}><Icon size={36} /></div>
                                        <div>
                                            <h3 className="text-xl font-bold text-navy-900 group-hover:text-green-700">{service.label}</h3>
                                            <p className="text-sm text-gray-400 mt-1">{service.labelHi}</p>
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </motion.div>
                    )}

                    {step === 'form' && (
                        <motion.div key="form" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl border border-grey-200 p-12 mt-6 max-w-2xl mx-auto">
                            <h2 className="text-3xl font-display text-navy-900 mb-8">
                                {WASTE_SERVICES.find(s => s.id === selectedService)?.label}
                            </h2>

                            <div className="space-y-6">
                                <div>
                                    <label className="block text-lg font-bold text-navy-700 mb-3">Your Address</label>
                                    <textarea rows={3} value={address} onChange={e => setAddress(e.target.value)}
                                        placeholder="Enter full address"
                                        className="w-full text-lg p-5 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-green-500 outline-none resize-none" />
                                </div>

                                {selectedService === 'bulk_pickup' && (
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-3">Type of Bulk Waste</label>
                                        <div className="grid grid-cols-2 gap-3">
                                            {['Furniture', 'Electronics', 'Construction', 'Garden/Tree'].map(type => (
                                                <button key={type} onClick={() => setBulkType(type)}
                                                    className={`py-4 rounded-xl border-2 font-semibold transition-all ${bulkType === type ? 'border-green-500 bg-green-50 text-green-700' : 'border-gray-200 text-gray-600'}`}>
                                                    {type}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {(selectedService === 'illegal_dumping' || selectedService === 'garbage_complaint') && (
                                    <>
                                        <div>
                                            <label className="block text-lg font-bold text-navy-700 mb-3">Describe the Issue</label>
                                            <textarea rows={3} value={description} onChange={e => setDescription(e.target.value)}
                                                placeholder="Describe the problem in detail..."
                                                className="w-full text-lg p-5 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-green-500 outline-none resize-none" />
                                        </div>
                                        <div>
                                            <label className="block text-lg font-bold text-navy-700 mb-3">Photo Evidence</label>
                                            {evidenceBlob ? (
                                                <div className="flex items-center justify-between p-4 bg-green-50 rounded-2xl border-2 border-green-200">
                                                    <div className="flex items-center gap-3">
                                                        <CheckCircle size={24} className="text-green-600" />
                                                        <span className="font-bold text-green-800">Evidence Attached</span>
                                                    </div>
                                                    <button onClick={() => setEvidenceBlob(null)} className="text-red-500 font-bold hover:underline">Remove</button>
                                                </div>
                                            ) : (
                                                <button onClick={() => setShowScanner(true)} className="w-full py-5 border-2 border-dashed border-gray-300 rounded-2xl text-gray-500 font-bold hover:bg-gray-50 hover:border-green-500 hover:text-green-600 transition-colors flex flex-col items-center gap-2">
                                                    <Camera size={28} />
                                                    <span>Capture Photo Evidence</span>
                                                </button>
                                            )}
                                        </div>
                                    </>
                                )}

                                {(selectedService === 'bulk_pickup' || selectedService === 'segregation') && (
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-3">Preferred Pickup Date</label>
                                        <input type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)}
                                            min={new Date().toISOString().split('T')[0]}
                                            className="w-full text-xl py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-green-500 outline-none" />
                                    </div>
                                )}

                                <div>
                                    <label className="block text-lg font-bold text-navy-700 mb-3">Mobile Number</label>
                                    <input type="tel" placeholder="+91 XXXXX XXXXX"
                                        className="w-full text-xl font-mono py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-green-500 outline-none" />
                                </div>

                                <button onClick={handleSubmit} disabled={loading || !address.trim()}
                                    className="w-full bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white py-5 rounded-2xl text-xl font-bold transition-colors flex items-center justify-center gap-3">
                                    {loading ? <><Loader size={24} className="animate-spin" /> Submitting...</> : 'Submit Request'}
                                </button>
                            </div>
                            <button onClick={handleReset} className="w-full mt-4 text-gray-400 hover:text-navy-600 text-lg">← Back to Services</button>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* AI EVIDENCE SCANNER OVERLAY */}
                <PhotoEvidenceCapture
                    isOpen={showScanner}
                    onClose={() => setShowScanner(false)}
                    onCapture={(blob) => setEvidenceBlob(blob)}
                />
            </div>
        </div>
    );
};
