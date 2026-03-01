import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Home, CheckCircle, Loader, Search } from 'lucide-react';

const MOCK_PROPERTY = {
    propertyId: 'BBD-K-12345',
    ownerName: 'Ramesh Kumar Sharma',
    address: 'Flat 302, Shantidham, Andheri West, Mumbai - 400058',
    type: 'Residential',
    area: '650 sq.ft',
    financialYear: '2025-26',
    annualTax: 4800,
    rebate: 720,
    arrears: 0,
    penalty: 0,
    totalPayable: 4080,
    lastPaidYear: '2024-25',
};

type Step = 'search' | 'loading' | 'details' | 'payment' | 'success';

export const PropertyTaxHub: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState<Step>('search');
    const [propId, setPropId] = useState('');
    const [paymentLoading, setPaymentLoading] = useState(false);

    const handleSearch = () => {
        if (!propId.trim()) return;
        setStep('loading');
        setTimeout(() => setStep('details'), 1400);
    };

    const handlePay = () => {
        setStep('payment');
    };

    const handleConfirmPayment = () => {
        setPaymentLoading(true);
        setTimeout(() => { setPaymentLoading(false); setStep('success'); }, 2000);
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
                    <h2 className="text-4xl font-display font-bold text-navy-900 mb-2">Tax Paid Successfully!</h2>
                    <p className="text-xl text-gray-500 mb-6">संपत्ति कर सफलतापूर्वक जमा</p>
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-5 mb-8 text-left space-y-2">
                        <div className="flex justify-between text-lg">
                            <span className="text-gray-500">Property ID</span>
                            <span className="font-mono font-bold text-navy-900">{MOCK_PROPERTY.propertyId}</span>
                        </div>
                        <div className="flex justify-between text-lg">
                            <span className="text-gray-500">Amount Paid</span>
                            <span className="font-bold text-green-600">₹{MOCK_PROPERTY.totalPayable.toFixed(2)}</span>
                        </div>
                        <div className="flex justify-between text-lg">
                            <span className="text-gray-500">Receipt No.</span>
                            <span className="font-mono text-green-800">PTAX{Date.now()}</span>
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <button onClick={() => navigate('/services')} className="flex-1 bg-navy-700 text-white py-5 rounded-2xl text-xl font-bold hover:bg-navy-600 transition-colors">
                            All Services
                        </button>
                        <button onClick={() => navigate('/dashboard')} className="flex-1 bg-white border-2 border-grey-200 text-navy-700 py-5 rounded-2xl text-xl font-bold">
                            Dashboard
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-navy-50">
            <header className="bg-navy-700 text-white p-8 rounded-b-[40px] shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20" />
                <div className="relative z-10 flex items-center justify-between">
                    <button onClick={() => step !== 'search' ? setStep('search') : navigate(-1)}
                        className="flex items-center gap-2 bg-white/20 hover:bg-white/30 p-4 rounded-xl border border-white/20 transition-colors">
                        <ChevronLeft size={32} /><span className="text-xl font-medium">Back / वापस</span>
                    </button>
                    <div className="flex items-center gap-6">
                        <div className="bg-white/20 p-4 rounded-2xl border border-white/30">
                            <Home size={48} className="text-white" />
                        </div>
                        <div className="text-right">
                            <h1 className="text-5xl font-display mb-1">Property Tax</h1>
                            <p className="text-2xl text-white/80">संपत्ति कर</p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-2xl mx-auto p-10">
                <AnimatePresence mode="wait">

                    {step === 'search' && (
                        <motion.div key="search" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl p-12 mt-4">
                            <h2 className="text-3xl font-display text-navy-900 mb-8">Find Your Property</h2>
                            <label className="block text-lg font-bold text-navy-700 mb-3">Property ID / संपत्ति आईडी</label>
                            <div className="flex gap-3 mb-4">
                                <input type="text" value={propId} onChange={e => setPropId(e.target.value)}
                                    placeholder="e.g. BBD-K-12345"
                                    className="flex-1 text-2xl font-mono py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-navy-600 outline-none" />
                                <button onClick={handleSearch} disabled={!propId.trim()}
                                    className="bg-navy-700 disabled:opacity-40 text-white px-8 rounded-2xl hover:bg-navy-600 transition-colors">
                                    <Search size={32} />
                                </button>
                            </div>
                            <div className="bg-navy-50 border border-navy-200 rounded-xl p-4 text-sm text-navy-700">
                                🎭 Demo: Use property ID <strong>BBD-K-12345</strong>
                            </div>
                        </motion.div>
                    )}

                    {step === 'loading' && (
                        <motion.div key="loading" initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center py-20">
                            <Loader size={56} className="text-navy-600 animate-spin mb-6" />
                            <p className="text-xl text-gray-500">Fetching property details...</p>
                        </motion.div>
                    )}

                    {(step === 'details' || step === 'payment') && (
                        <motion.div key="details" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="mt-4 space-y-6">
                            {/* Property Card */}
                            <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
                                <div className="bg-navy-800 text-white p-6">
                                    <div className="flex justify-between">
                                        <div>
                                            <p className="text-sm opacity-70">Owner Name</p>
                                            <h3 className="text-2xl font-bold">{MOCK_PROPERTY.ownerName}</h3>
                                            <p className="text-sm opacity-70 mt-1 font-mono">{MOCK_PROPERTY.propertyId}</p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-sm opacity-70">F.Y.</p>
                                            <p className="font-bold">{MOCK_PROPERTY.financialYear}</p>
                                        </div>
                                    </div>
                                    <p className="text-sm opacity-70 mt-3">{MOCK_PROPERTY.address}</p>
                                </div>
                                <div className="p-8">
                                    <div className="flex gap-4 mb-6 text-center">
                                        {[['Type', MOCK_PROPERTY.type], ['Area', MOCK_PROPERTY.area], ['Last Paid', MOCK_PROPERTY.lastPaidYear]].map(([k, v]) => (
                                            <div key={k} className="flex-1 bg-gray-50 rounded-xl p-3">
                                                <p className="text-xs text-gray-400">{k}</p>
                                                <p className="font-bold text-navy-900 mt-1">{v}</p>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="space-y-3 border-t pt-5">
                                        {[
                                            ['Annual Tax', `₹${MOCK_PROPERTY.annualTax.toFixed(2)}`],
                                            ['Early Payment Rebate (15%)', `-₹${MOCK_PROPERTY.rebate.toFixed(2)}`],
                                            ['Previous Arrears', `₹${MOCK_PROPERTY.arrears.toFixed(2)}`],
                                        ].map(([k, v]) => (
                                            <div key={k} className="flex justify-between text-lg">
                                                <span className="text-gray-500">{k}</span>
                                                <span className={`font-semibold ${v.startsWith('-') ? 'text-green-600' : 'text-navy-900'}`}>{v}</span>
                                            </div>
                                        ))}
                                        <div className="flex justify-between text-3xl font-bold pt-3 border-t-2 border-navy-800">
                                            <span>Total Payable</span>
                                            <span className="text-navy-700">₹{MOCK_PROPERTY.totalPayable.toFixed(2)}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {step === 'details' && (
                                <button onClick={handlePay} className="w-full bg-green-600 hover:bg-green-700 text-white py-6 rounded-2xl text-2xl font-bold transition-colors">
                                    Pay ₹{MOCK_PROPERTY.totalPayable.toFixed(2)} Now
                                </button>
                            )}

                            {step === 'payment' && (
                                <div className="bg-white rounded-3xl shadow-xl p-10">
                                    <h3 className="text-2xl font-bold text-navy-900 mb-6">Select Payment Method</h3>
                                    <div className="space-y-3 mb-8">
                                        {['UPI / QR Code', 'Debit / Credit Card', 'Net Banking', 'Cash at Counter'].map((m, i) => (
                                            <div key={m} className={`flex items-center gap-4 p-5 rounded-2xl border-2 cursor-pointer ${i === 0 ? 'border-navy-600 bg-navy-50' : 'border-gray-200'}`}>
                                                <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${i === 0 ? 'border-navy-600' : 'border-gray-400'}`}>
                                                    {i === 0 && <div className="w-3 h-3 rounded-full bg-navy-600" />}
                                                </div>
                                                <span className="font-semibold text-navy-900 text-lg">{m}</span>
                                            </div>
                                        ))}
                                    </div>
                                    <button onClick={handleConfirmPayment} disabled={paymentLoading}
                                        className="w-full bg-navy-700 hover:bg-navy-600 disabled:opacity-50 text-white py-6 rounded-2xl text-2xl font-bold transition-colors flex items-center justify-center gap-3">
                                        {paymentLoading ? <><Loader size={28} className="animate-spin" /> Processing...</> : `Confirm & Pay ₹${MOCK_PROPERTY.totalPayable.toFixed(2)}`}
                                    </button>
                                </div>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
