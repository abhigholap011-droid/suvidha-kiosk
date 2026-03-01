import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, FileCheck, Baby, Heart, Briefcase, CheckCircle, Loader } from 'lucide-react';

const CERT_SERVICES = [
    { id: 'birth', label: 'Birth Certificate', labelHi: 'जन्म प्रमाण पत्र', icon: Baby, color: 'bg-blue-500', fee: 50, days: '7-10 days' },
    { id: 'death', label: 'Death Certificate', labelHi: 'मृत्यु प्रमाण पत्र', icon: FileCheck, color: 'bg-gray-600', fee: 50, days: '7-10 days' },
    { id: 'marriage', label: 'Marriage Certificate', labelHi: 'विवाह प्रमाण पत्र', icon: Heart, color: 'bg-red-500', fee: 100, days: '15-20 days' },
    { id: 'trade', label: 'Trade License', labelHi: 'व्यापार लाइसेंस', icon: Briefcase, color: 'bg-orange-500', fee: 500, days: '20-30 days' },
];

type Step = 'select' | 'form' | 'success';

interface SuccessData { appNo: string; fee: number; days: string; }

export const CertificatesHub: React.FC = () => {
    const navigate = useNavigate();
    const [selectedService, setSelectedService] = useState<string | null>(null);
    const [step, setStep] = useState<Step>('select');
    const [loading, setLoading] = useState(false);
    const [successData, setSuccessData] = useState<SuccessData | null>(null);

    const currentService = CERT_SERVICES.find(s => s.id === selectedService);

    const handleSubmit = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setSuccessData({
                appNo: `MUNIC/2026/${Math.floor(Math.random() * 90000) + 10000}`,
                fee: currentService?.fee || 50,
                days: currentService?.days || '7-10 days',
            });
            setStep('success');
        }, 2000);
    };

    const handleReset = () => {
        setSelectedService(null);
        setStep('select');
        setSuccessData(null);
    };

    if (step === 'success' && successData) {
        return (
            <div className="min-h-screen bg-navy-50 flex items-center justify-center p-8">
                <motion.div initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-3xl p-16 shadow-xl text-center max-w-xl w-full">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}
                        className="w-28 h-28 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-8">
                        <CheckCircle size={64} className="text-blue-500" />
                    </motion.div>
                    <h2 className="text-4xl font-display font-bold text-navy-900 mb-2">Application Submitted!</h2>
                    <p className="text-xl text-gray-500 mb-6">आवेदन सफलतापूर्वक जमा</p>
                    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-6 mb-8 text-left space-y-3">
                        <div className="flex justify-between text-lg">
                            <span className="text-gray-500">Application No.</span>
                            <span className="font-mono font-bold text-navy-900">{successData.appNo}</span>
                        </div>
                        <div className="flex justify-between text-lg">
                            <span className="text-gray-500">Service</span>
                            <span className="font-semibold">{currentService?.label}</span>
                        </div>
                        <div className="flex justify-between text-lg">
                            <span className="text-gray-500">Fee Paid</span>
                            <span className="font-bold text-green-600">₹{successData.fee}</span>
                        </div>
                        <div className="flex justify-between text-lg">
                            <span className="text-gray-500">Expected in</span>
                            <span className="font-semibold text-blue-600">{successData.days}</span>
                        </div>
                    </div>
                    <p className="text-gray-500 text-sm mb-6">You can track your application using the application number</p>
                    <div className="flex gap-4">
                        <button onClick={() => navigate('/track')} className="flex-1 bg-blue-600 text-white py-5 rounded-2xl text-xl font-bold hover:bg-blue-500 transition-colors">
                            Track Status
                        </button>
                        <button onClick={handleReset} className="flex-1 bg-white border-2 border-grey-200 text-navy-700 py-5 rounded-2xl text-xl font-bold">
                            New Application
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-navy-50">
            <header className="bg-green-800 text-white p-8 rounded-b-[40px] shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
                <div className="relative z-10 flex items-center justify-between">
                    <button onClick={() => step !== 'select' ? handleReset() : navigate(-1)}
                        className="flex items-center gap-2 bg-white/20 hover:bg-white/30 p-4 rounded-xl border border-white/20 transition-colors">
                        <ChevronLeft size={32} /><span className="text-xl font-medium">Back / वापस</span>
                    </button>
                    <div className="flex items-center gap-6">
                        <div className="bg-white/20 p-4 rounded-2xl border border-white/30">
                            <FileCheck size={48} className="text-white" />
                        </div>
                        <div className="text-right">
                            <h1 className="text-5xl font-display mb-1">Certificates</h1>
                            <p className="text-2xl text-white/80">प्रमाण पत्र</p>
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
                                <h2 className="text-3xl font-bold text-navy-900 border-b-2 border-grey-200 pb-4">Select Certificate Type</h2>
                            </div>
                            {CERT_SERVICES.map((service, idx) => {
                                const Icon = service.icon;
                                return (
                                    <motion.button key={service.id}
                                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08 }}
                                        whileHover={{ scale: 1.03, y: -4 } as any} whileTap={{ scale: 0.97 }}
                                        onClick={() => { setSelectedService(service.id); setStep('form'); }}
                                        className="bg-white p-8 rounded-[28px] shadow-md border-2 border-transparent hover:border-green-400 flex items-center gap-5 group text-left transition-all">
                                        <div className={`${service.color} p-4 rounded-xl text-white shadow-md`}><Icon size={36} /></div>
                                        <div className="flex-1">
                                            <h3 className="text-xl font-bold text-navy-900 group-hover:text-green-800">{service.label}</h3>
                                            <p className="text-sm text-gray-400 mt-1">{service.labelHi}</p>
                                            <div className="flex gap-4 mt-2">
                                                <span className="text-xs bg-green-50 text-green-700 px-2 py-1 rounded">Fee: ₹{service.fee}</span>
                                                <span className="text-xs bg-blue-50 text-blue-700 px-2 py-1 rounded">{service.days}</span>
                                            </div>
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </motion.div>
                    )}

                    {step === 'form' && currentService && (
                        <motion.div key="form" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl border border-grey-200 p-12 mt-6 max-w-2xl mx-auto">
                            <div className="flex items-center gap-4 mb-8">
                                <div className={`${currentService.color} p-3 rounded-xl text-white`}>
                                    {React.createElement(currentService.icon, { size: 32 })}
                                </div>
                                <div>
                                    <h2 className="text-2xl font-display text-navy-900">{currentService.label}</h2>
                                    <p className="text-gray-400">{currentService.labelHi} • Fee: ₹{currentService.fee}</p>
                                </div>
                            </div>

                            <div className="space-y-6">
                                {selectedService === 'birth' && (
                                    <>
                                        <FormField label="Child's Full Name" placeholder="Enter full name as on hospital records" />
                                        <FormField label="Date of Birth" type="date" placeholder="" />
                                        <FormField label="Father's Name" placeholder="Enter father's full name" />
                                        <FormField label="Mother's Name" placeholder="Enter mother's full name" />
                                        <FormField label="Hospital / Place of Birth" placeholder="Enter hospital or place name" />
                                    </>
                                )}
                                {selectedService === 'death' && (
                                    <>
                                        <FormField label="Deceased's Full Name" placeholder="Enter full name" />
                                        <FormField label="Date of Death" type="date" placeholder="" />
                                        <FormField label="Place of Death" placeholder="Hospital or address" />
                                        <FormField label="Cause of Death" placeholder="As per death certificate" />
                                        <FormField label="Informant's Name" placeholder="Who is registering this" />
                                    </>
                                )}
                                {selectedService === 'marriage' && (
                                    <>
                                        <FormField label="Groom's Full Name" placeholder="Enter groom's name" />
                                        <FormField label="Bride's Full Name" placeholder="Enter bride's name" />
                                        <FormField label="Date of Marriage" type="date" placeholder="" />
                                        <FormField label="Place of Marriage" placeholder="Venue / Temple / Church etc." />
                                        <FormField label="Preferred Appointment Date" type="date" placeholder="" />
                                    </>
                                )}
                                {selectedService === 'trade' && (
                                    <>
                                        <FormField label="Business Name" placeholder="Enter registered business name" />
                                        <FormField label="Business Type" placeholder="e.g. Retail, Restaurant, Manufacturing" />
                                        <FormField label="Business Address" placeholder="Full address" />
                                        <FormField label="Annual Turnover (approx)" placeholder="₹ amount" />
                                        <FormField label="Aadhaar Number" placeholder="XXXX XXXX XXXX" />
                                    </>
                                )}

                                <div>
                                    <label className="block text-lg font-bold text-navy-700 mb-3">Mobile Number</label>
                                    <input type="tel" placeholder="+91 XXXXX XXXXX"
                                        className="w-full text-xl font-mono py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-green-600 outline-none" />
                                </div>

                                <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-sm text-yellow-800">
                                    📎 Note: Original documents required for verification. Bring originals to the nearest Municipal office.
                                </div>

                                <button onClick={handleSubmit} disabled={loading}
                                    className="w-full bg-green-700 hover:bg-green-800 disabled:opacity-50 text-white py-5 rounded-2xl text-xl font-bold transition-colors flex items-center justify-center gap-3">
                                    {loading ? <><Loader size={24} className="animate-spin" /> Submitting...</> : `Submit & Pay ₹${currentService.fee}`}
                                </button>
                            </div>
                            <button onClick={handleReset} className="w-full mt-4 text-gray-400 hover:text-navy-600 text-lg">← Back to Certificates</button>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

const FormField: React.FC<{ label: string; placeholder: string; type?: string }> = ({ label, placeholder, type = 'text' }) => (
    <div>
        <label className="block text-lg font-bold text-navy-700 mb-3">{label}</label>
        <input type={type} placeholder={placeholder}
            className="w-full text-xl py-4 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-green-600 outline-none" />
    </div>
);
