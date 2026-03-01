import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Droplet, Wrench, ShieldAlert, CreditCard, CheckCircle, Loader } from 'lucide-react';

const WATER_SERVICES = [
    { id: 'pay_bill', label: 'Pay Water Bill', labelHi: 'पानी बिल भुगतान', icon: CreditCard, color: 'bg-blue-600' },
    { id: 'new_connection', label: 'Request New Connection', labelHi: 'नया कनेक्शन', icon: Droplet, color: 'bg-navy-600' },
    { id: 'pipeline_issue', label: 'Report Pipeline Burst', labelHi: 'पाइपलाइन टूटने की सूचना', icon: ShieldAlert, color: 'bg-red-500' },
    { id: 'maintenance', label: 'Sewage Maintenance', labelHi: 'सीवेज रखरखाव', icon: Wrench, color: 'bg-orange-500' },
];

const MOCK_WATER_BILL = {
    accountNo: 'MWB2026001234',
    name: 'Ramesh Kumar',
    period: 'Feb 2026',
    amount: 680.00,
    dueDate: '20 March 2026',
};

type Step = 'select' | 'form' | 'bill_preview' | 'payment' | 'success';

export const WaterHub: React.FC = () => {
    const navigate = useNavigate();
    const [selectedService, setSelectedService] = useState<string | null>(null);
    const [step, setStep] = useState<Step>('select');
    const [accountNo, setAccountNo] = useState('');
    const [loading, setLoading] = useState(false);

    const handleFetchBill = () => {
        if (!accountNo.trim()) return;
        setLoading(true);
        setTimeout(() => { setLoading(false); setStep('bill_preview'); }, 1500);
    };

    const handlePayNow = () => setStep('payment');

    const handleConfirmPayment = () => {
        setLoading(true);
        setTimeout(() => { setLoading(false); setStep('success'); }, 2000);
    };

    const handleSubmitForm = () => {
        setLoading(true);
        setTimeout(() => { setLoading(false); setStep('success'); }, 1500);
    };

    const handleReset = () => {
        setSelectedService(null);
        setStep('select');
        setAccountNo('');
        setLoading(false);
    };

    if (step === 'success') {
        return (
            <div className="min-h-screen bg-navy-50 flex items-center justify-center p-8">
                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-3xl p-16 shadow-xl text-center max-w-xl w-full">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}
                        className="w-28 h-28 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-8">
                        <CheckCircle size={64} className="text-blue-500" />
                    </motion.div>
                    <h2 className="text-4xl font-display font-bold text-navy-900 mb-3">
                        {selectedService === 'pay_bill' ? 'Payment Successful!' : 'Request Submitted!'}
                    </h2>
                    <p className="text-xl text-gray-500 mb-6">
                        {selectedService === 'pay_bill' ? 'भुगतान सफल रहा' : 'अनुरोध सफलतापूर्वक जमा'}
                    </p>
                    <div className="bg-blue-50 border border-blue-200 rounded-2xl p-5 mb-8">
                        <p className="font-mono text-blue-800 font-bold text-lg">REF: WTR{Date.now()}</p>
                        <p className="text-blue-600 text-sm mt-1">Save this reference number</p>
                    </div>
                    <div className="flex gap-4">
                        <button onClick={handleReset} className="flex-1 bg-blue-600 text-white py-5 rounded-2xl text-xl font-bold hover:bg-blue-500 transition-colors">
                            Back to Services
                        </button>
                        <button onClick={() => navigate('/dashboard')} className="flex-1 bg-white border-2 border-grey-200 text-navy-700 py-5 rounded-2xl text-xl font-bold hover:bg-grey-50 transition-colors">
                            Dashboard
                        </button>
                    </div>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-navy-50">
            <header className="bg-blue-600 text-white p-8 rounded-b-[40px] shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
                <div className="relative z-10 flex items-center justify-between">
                    <button onClick={() => step !== 'select' ? handleReset() : navigate(-1)}
                        className="flex items-center gap-2 bg-white/20 hover:bg-white/30 p-4 rounded-xl border border-white/20 transition-colors">
                        <ChevronLeft size={32} />
                        <span className="text-xl font-medium">Back / वापस</span>
                    </button>
                    <div className="flex items-center gap-6">
                        <div className="bg-white/20 p-4 rounded-2xl border border-white/30">
                            <Droplet size={48} className="text-white" />
                        </div>
                        <div className="text-right">
                            <h1 className="text-5xl font-display mb-1">Water Hub</h1>
                            <p className="text-2xl text-white/90">जल सेवाएँ</p>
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
                            {WATER_SERVICES.map((service, idx) => {
                                const Icon = service.icon;
                                return (
                                    <motion.button key={service.id}
                                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08 }}
                                        whileHover={{ scale: 1.03, y: -4 } as any} whileTap={{ scale: 0.97 }}
                                        onClick={() => { setSelectedService(service.id); setStep('form'); }}
                                        className="bg-white p-8 rounded-[28px] shadow-md border-2 border-transparent hover:border-blue-400 flex items-center gap-5 group text-left transition-all">
                                        <div className={`${service.color} p-4 rounded-xl text-white shadow-md`}><Icon size={36} /></div>
                                        <div>
                                            <h3 className="text-xl font-bold text-navy-900 group-hover:text-blue-600">{service.label}</h3>
                                            <p className="text-sm text-gray-400 mt-1">{service.labelHi}</p>
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </motion.div>
                    )}

                    {step === 'form' && selectedService === 'pay_bill' && (
                        <motion.div key="pay_form" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl border border-grey-200 p-12 mt-6 max-w-2xl mx-auto">
                            <h2 className="text-3xl font-display text-navy-900 mb-8">Pay Water Bill</h2>
                            <label className="block text-lg font-bold text-navy-700 mb-3">Water Account Number / पानी खाता संख्या</label>
                            <input type="text" value={accountNo} onChange={e => setAccountNo(e.target.value)}
                                placeholder="Enter your account number (e.g. MWB2026001234)"
                                className="w-full text-2xl font-mono py-6 px-8 bg-gray-50 border-4 border-gray-200 rounded-2xl focus:border-blue-500 outline-none transition-all mb-6" />
                            <button onClick={handleFetchBill} disabled={loading || !accountNo.trim()}
                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-6 rounded-2xl text-2xl font-bold transition-colors flex items-center justify-center gap-3">
                                {loading ? <><Loader size={28} className="animate-spin" /> Fetching...</> : 'Fetch Bill Details'}
                            </button>
                            <button onClick={handleReset} className="w-full mt-4 text-gray-400 hover:text-navy-600 text-lg">Cancel</button>
                        </motion.div>
                    )}

                    {step === 'bill_preview' && (
                        <motion.div key="bill" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl border border-grey-200 p-12 mt-6 max-w-2xl mx-auto">
                            <div className="flex justify-between items-center mb-8">
                                <h2 className="text-3xl font-display text-navy-900">Water Bill Details</h2>
                                <span className="bg-red-100 text-red-700 font-bold text-sm px-4 py-2 rounded-full">UNPAID</span>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-6 mb-6 space-y-3">
                                {[
                                    ['Account No.', MOCK_WATER_BILL.accountNo],
                                    ['Name', MOCK_WATER_BILL.name],
                                    ['Bill Period', MOCK_WATER_BILL.period],
                                    ['Due Date', MOCK_WATER_BILL.dueDate],
                                ].map(([k, v]) => (
                                    <div key={k} className="flex justify-between text-lg">
                                        <span className="text-gray-500">{k}</span>
                                        <span className="font-semibold text-navy-900">{v}</span>
                                    </div>
                                ))}
                            </div>
                            <div className="border-t-2 border-dashed border-gray-200 pt-6 mb-8">
                                <div className="flex justify-between text-3xl font-bold">
                                    <span className="text-navy-900">Total Amount</span>
                                    <span className="text-blue-600">₹{MOCK_WATER_BILL.amount.toFixed(2)}</span>
                                </div>
                            </div>
                            <button onClick={handlePayNow} className="w-full bg-navy-700 hover:bg-navy-600 text-white py-6 rounded-2xl text-2xl font-bold transition-colors">
                                Pay Now / अभी भुगतान करें
                            </button>
                        </motion.div>
                    )}

                    {step === 'payment' && (
                        <motion.div key="payment" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl p-12 mt-6 max-w-2xl mx-auto">
                            <h2 className="text-3xl font-display text-navy-900 mb-8">Choose Payment Method</h2>
                            <div className="space-y-3 mb-8">
                                {['UPI / QR Code', 'Debit / Credit Card', 'Net Banking', 'Cash at Counter'].map((method, i) => (
                                    <button key={method}
                                        className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 text-left transition-all ${i === 0 ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'}`}>
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${i === 0 ? 'border-blue-500' : 'border-gray-400'}`}>
                                            {i === 0 && <div className="w-3 h-3 rounded-full bg-blue-500" />}
                                        </div>
                                        <span className="font-semibold text-navy-900">{method}</span>
                                    </button>
                                ))}
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4 mb-6 flex justify-between text-xl font-bold">
                                <span>Total</span>
                                <span className="text-blue-600">₹{MOCK_WATER_BILL.amount.toFixed(2)}</span>
                            </div>
                            <button onClick={handleConfirmPayment} disabled={loading}
                                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white py-6 rounded-2xl text-2xl font-bold transition-colors flex items-center justify-center gap-3">
                                {loading ? <><Loader size={28} className="animate-spin" /> Processing...</> : `Confirm & Pay ₹${MOCK_WATER_BILL.amount.toFixed(2)}`}
                            </button>
                        </motion.div>
                    )}

                    {step === 'form' && selectedService !== 'pay_bill' && (
                        <motion.div key="other_form" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl border border-grey-200 p-12 mt-6 max-w-2xl mx-auto">
                            <h2 className="text-3xl font-display text-navy-900 mb-8">
                                {WATER_SERVICES.find(s => s.id === selectedService)?.label}
                            </h2>
                            <div className="space-y-6">
                                {selectedService === 'pipeline_issue' && (
                                    <div className="bg-red-50 border-2 border-red-200 rounded-2xl p-5 mb-2">
                                        <p className="text-red-700 font-bold">⚠️ Pipeline Burst — Emergency</p>
                                        <p className="text-red-600 text-sm mt-1">Our team will be dispatched within 2 hours.</p>
                                    </div>
                                )}
                                <div>
                                    <label className="block text-lg font-bold text-navy-700 mb-3">Your Full Address</label>
                                    <textarea rows={3} placeholder="Enter your full address"
                                        className="w-full text-lg p-5 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-blue-500 outline-none resize-none" />
                                </div>
                                <div>
                                    <label className="block text-lg font-bold text-navy-700 mb-3">Mobile Number</label>
                                    <input type="tel" placeholder="+91 XXXXX XXXXX"
                                        className="w-full text-xl font-mono py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-blue-500 outline-none" />
                                </div>
                                {selectedService === 'maintenance' && (
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-3">Preferred Date</label>
                                        <input type="date" min={new Date().toISOString().split('T')[0]}
                                            className="w-full text-xl py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-blue-500 outline-none" />
                                    </div>
                                )}
                                <button onClick={handleSubmitForm} disabled={loading}
                                    className={`w-full ${selectedService === 'pipeline_issue' ? 'bg-red-600 hover:bg-red-700' : 'bg-blue-600 hover:bg-blue-700'} disabled:opacity-50 text-white py-5 rounded-2xl text-xl font-bold transition-colors flex items-center justify-center gap-3`}>
                                    {loading ? <><Loader size={24} className="animate-spin" /> Submitting...</> : 'Submit Request'}
                                </button>
                            </div>
                            <button onClick={handleReset} className="w-full mt-4 text-gray-400 hover:text-navy-600 text-lg">← Back to Services</button>
                        </motion.div>
                    )}

                </AnimatePresence>
            </div>
        </div>
    );
};
