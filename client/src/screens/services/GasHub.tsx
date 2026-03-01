import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Flame, ShieldAlert, CreditCard, Activity, CheckCircle, Loader, AlertTriangle, ShieldCheck, ScanLine } from 'lucide-react';
import VisionScanner from '../../components/ai/VisionScanner';
import { useGamificationStore } from '../../stores/gamificationStore';
import confetti from 'canvas-confetti';
import QRCode from 'react-qr-code';

const GAS_SERVICES = [
    { id: 'pay_bill', label: 'Pay PNG Bill', labelHi: 'पीएनजी बिल भुगतान', icon: CreditCard, color: 'bg-red-500' },
    { id: 'book_cylinder', label: 'Book LPG Cylinder', labelHi: 'एलपीजी सिलेंडर बुक करें', icon: Flame, color: 'bg-orange-500' },
    { id: 'safety_check', label: 'Request Safety Check', labelHi: 'सुरक्षा जांच', icon: Activity, color: 'bg-green-600' },
    { id: 'leakage', label: 'Report Gas Leakage', labelHi: 'गैस रिसाव की सूचना', icon: ShieldAlert, color: 'bg-red-700' },
];

type Step = 'select' | 'form' | 'bill_preview' | 'payment' | 'success';

export const GasHub: React.FC = () => {
    const navigate = useNavigate();
    const [selectedService, setSelectedService] = useState<string | null>(null);
    const [step, setStep] = useState<Step>('select');
    const [cylinderType, setCylinderType] = useState('14.2');
    const [loading, setLoading] = useState(false);
    const [pngNumber, setPngNumber] = useState('');
    const [showScanner, setShowScanner] = useState(false);
    const [receiptHash, setReceiptHash] = useState('');
    const [anomaly, setAnomaly] = useState<{ warning: string, action: string } | null>(null);
    const addPoints = useGamificationStore(state => state.addPoints);

    const generateDigitalSignature = async (txnId: string, citizenId: string) => {
        const data = `${txnId}-${citizenId}-${Date.now()}`;
        const msgUint8 = new TextEncoder().encode(data);
        const hashBuffer = await crypto.subtle.digest('SHA-256', msgUint8);
        const hashArray = Array.from(new Uint8Array(hashBuffer));
        return hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
    };

    const checkAnomaly = (currentAmount: number, historyArray: number[]) => {
        const avg = historyArray.reduce((a, b) => a + b, 0) / historyArray.length;
        const threshold = avg * 1.30; // 30% higher than average
        if (currentAmount > threshold) {
            return {
                warning: "🚨 Bill is 30% higher than usual!",
                action: "Raise Dispute"
            };
        }
        return null;
    };

    const handleSubmit = () => {
        if (selectedService === 'leakage') {
            // Emergency - show immediate confirmation
            addPoints(200, 'Gas Emergency Reported');
            setStep('success');
            return;
        }
        if (selectedService === 'book_cylinder') {
            setStep('payment');
            return;
        }
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            if (selectedService === 'pay_bill') {
                const history = [800, 850, 790, 820, 810, 830]; // Mock PNG history avg ~816
                setAnomaly(checkAnomaly(1200.50, history)); // Mock current PNG bill 1200.50 (> 1.3 * 816)
                setStep('bill_preview');
            } else {
                addPoints(500, 'Gas Bill Paid On Time');
                generateDigitalSignature(`TXN${Date.now()}`, 'USR789').then(hash => {
                    setReceiptHash(hash);
                    setStep('success');
                    confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
                });
            }
        }, 1500);
    };

    const handlePayment = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            addPoints(500, 'LPG Cylinder Booked');
            generateDigitalSignature(`TXN${Date.now()}`, 'USR789').then(hash => {
                setReceiptHash(hash);
                setStep('success');
                confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } });
            });
        }, 2000);
    };

    const handleReset = () => {
        setSelectedService(null);
        setStep('select');
        setLoading(false);
    };

    const cylinderPrice = cylinderType === '14.2' ? 903.00 : 467.50;

    if (step === 'success') {
        const isLeakage = selectedService === 'leakage';
        return (
            <div className="min-h-screen bg-navy-50 flex items-center justify-center p-8">
                <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-3xl p-16 shadow-xl text-center max-w-xl w-full">
                    <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', delay: 0.2 }}
                        className={`w-28 h-28 ${isLeakage ? 'bg-red-100' : 'bg-green-100'} rounded-full flex items-center justify-center mx-auto mb-8`}>
                        {isLeakage
                            ? <AlertTriangle size={64} className="text-red-500" />
                            : <CheckCircle size={64} className="text-green-500" />}
                    </motion.div>
                    <h2 className="text-4xl font-display font-bold text-navy-900 mb-3">
                        {isLeakage ? 'Emergency Alert Sent!' : 'Request Submitted!'}
                    </h2>
                    <p className="text-xl text-gray-500 mb-2">
                        {isLeakage ? 'आपातकालीन सूचना भेज दी गई' : 'अनुरोध सफलतापूर्वक जमा'}
                    </p>
                    {isLeakage && (
                        <div className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-6 text-left">
                            <p className="font-bold text-red-700">⚠️ Safety Steps:</p>
                            <ul className="text-red-600 text-sm mt-2 space-y-1">
                                <li>• Evacuate the area immediately</li>
                                <li>• Do NOT switch on/off any electrical switches</li>
                                <li>• Call emergency: 1906 (Gas Emergency)</li>
                                <li>• Our team will arrive within 30 minutes</li>
                            </ul>
                        </div>
                    )}
                    {!isLeakage && (
                        <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-8 text-left relative overflow-hidden">
                            <p className="text-sm text-green-700 font-semibold mb-1">Transaction ID</p>
                            <p className="font-mono text-green-900 text-lg">REF: GAS{Date.now()}</p>
                            <div className="mt-4 pt-4 border-t border-green-200/50 pr-20">
                                <p className="text-xs text-green-700 font-bold mb-2 flex items-center gap-1"><ShieldCheck size={14} /> Gov Digital Signature (SHA-256)</p>
                                <p className="font-mono text-[10px] text-green-800 break-all">{receiptHash || 'pending'}</p>
                            </div>
                            <div className="absolute bottom-4 right-4 opacity-30 mix-blend-multiply">
                                <QRCode value={receiptHash || 'pending'} size={60} />
                            </div>
                        </div>
                    )}
                    <button onClick={handleReset} className="w-full bg-navy-700 text-white py-5 rounded-2xl text-xl font-bold hover:bg-navy-600 transition-colors">
                        Back to Gas Services
                    </button>
                </motion.div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-navy-50">
            <header className="bg-red-500 text-white p-8 rounded-b-[40px] shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
                <div className="relative z-10 flex items-center justify-between">
                    <button onClick={() => step !== 'select' ? handleReset() : navigate(-1)}
                        className="flex items-center gap-2 bg-white/20 hover:bg-white/30 p-4 rounded-xl border border-white/20 transition-colors">
                        <ChevronLeft size={32} />
                        <span className="text-xl font-medium">Back / वापस</span>
                    </button>
                    <div className="flex items-center gap-6">
                        <div className="bg-white/20 p-4 rounded-2xl border border-white/30">
                            <Flame size={48} className="text-white" />
                        </div>
                        <div className="text-right">
                            <h1 className="text-5xl font-display mb-1">Gas Services</h1>
                            <p className="text-2xl text-white/90">गैस सेवाएँ</p>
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
                            {GAS_SERVICES.map((service, idx) => {
                                const Icon = service.icon;
                                const isEmergency = service.id === 'leakage';
                                return (
                                    <motion.button key={service.id}
                                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08 }}
                                        whileHover={{ scale: 1.03, y: -4 } as any} whileTap={{ scale: 0.97 }}
                                        onClick={() => { setSelectedService(service.id); setStep('form'); }}
                                        className={`bg-white p-8 rounded-[28px] shadow-md border-2 flex items-center gap-5 group text-left transition-all
                      ${isEmergency ? 'border-red-200 hover:border-red-500 hover:bg-red-50' : 'border-transparent hover:border-orange-300'}`}>
                                        <div className={`${service.color} p-4 rounded-xl text-white shadow-md`}><Icon size={36} /></div>
                                        <div>
                                            <h3 className={`text-xl font-bold ${isEmergency ? 'text-red-700' : 'text-navy-900 group-hover:text-red-600'}`}>
                                                {isEmergency && '🚨 '}{service.label}
                                            </h3>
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
                                {GAS_SERVICES.find(s => s.id === selectedService)?.label}
                            </h2>

                            {selectedService === 'leakage' && (
                                <div className="space-y-6">
                                    <div className="bg-red-50 border-2 border-red-300 rounded-2xl p-6">
                                        <p className="text-red-800 font-bold text-xl mb-2">⚠️ Emergency Procedure</p>
                                        <p className="text-red-700">Please evacuate the area. Do not use electrical switches. Open all windows.</p>
                                    </div>
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-3">Your Address</label>
                                        <input type="text" placeholder="Enter full address of leakage"
                                            className="w-full text-lg py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-red-500 outline-none" />
                                    </div>
                                    <button onClick={handleSubmit} className="w-full bg-red-600 hover:bg-red-700 text-white py-5 rounded-2xl text-xl font-bold transition-colors">
                                        🚨 Send Emergency Alert Now
                                    </button>
                                </div>
                            )}

                            {selectedService === 'book_cylinder' && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-4">Select Cylinder Size</label>
                                        <div className="grid grid-cols-2 gap-4">
                                            {['14.2', '5'].map(size => (
                                                <button key={size} onClick={() => setCylinderType(size)}
                                                    className={`py-6 border-2 rounded-2xl font-bold text-xl transition-all ${cylinderType === size ? 'border-orange-500 bg-orange-50 text-orange-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'}`}>
                                                    {size} kg Cylinder <br />
                                                    <span className="text-sm font-normal">₹{size === '14.2' ? '903.00' : '467.50'}</span>
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-3">LPG Consumer ID</label>
                                        <input type="text" placeholder="Enter your LPG Consumer ID"
                                            className="w-full text-xl font-mono py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-orange-500 outline-none" />
                                    </div>
                                    <button onClick={handleSubmit} className="w-full bg-orange-500 hover:bg-orange-600 text-white py-5 rounded-2xl text-xl font-bold transition-colors">
                                        Proceed to Pay ₹{cylinderPrice.toFixed(2)}
                                    </button>
                                </div>
                            )}

                            {selectedService === 'pay_bill' && (
                                <div className="space-y-6">
                                    <label className="block text-lg font-bold text-navy-700 mb-3">PNG Connection Number</label>
                                    <div className="flex gap-4 mb-6">
                                        <input type="text" value={pngNumber} onChange={e => setPngNumber(e.target.value)} placeholder="Enter your PNG connection number"
                                            className="flex-1 text-xl font-mono py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-red-500 outline-none" />
                                        <button onClick={() => setShowScanner(true)} className="px-6 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-2xl font-bold flex flex-col items-center justify-center gap-1 transition-colors">
                                            <ScanLine size={28} />
                                            <span className="text-xs">Scan Bill</span>
                                        </button>
                                    </div>
                                    <button onClick={handleSubmit} disabled={loading || !pngNumber.trim()}
                                        className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white py-5 rounded-2xl text-xl font-bold transition-colors flex items-center justify-center gap-3">
                                        {loading ? <><Loader size={24} className="animate-spin" /> Fetching...</> : 'Fetch Bill Details'}
                                    </button>
                                </div>
                            )}

                            {selectedService === 'safety_check' && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-3">Your Address</label>
                                        <textarea rows={3} placeholder="Enter address for safety inspection"
                                            className="w-full text-lg p-5 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-green-500 outline-none resize-none" />
                                    </div>
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-3">Preferred Date</label>
                                        <input type="date" min={new Date().toISOString().split('T')[0]}
                                            className="w-full text-xl py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-green-500 outline-none" />
                                    </div>
                                    <button onClick={handleSubmit} className="w-full bg-green-600 hover:bg-green-700 text-white py-5 rounded-2xl text-xl font-bold transition-colors">
                                        Schedule Safety Check
                                    </button>
                                </div>
                            )}

                            <button onClick={handleReset} className="w-full mt-4 text-gray-400 hover:text-navy-600 text-lg">← Back to Services</button>
                        </motion.div>
                    )}

                    {step === 'bill_preview' && (
                        <motion.div key="bill" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl border border-grey-200 p-12 mt-6 max-w-2xl mx-auto">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-3xl font-display text-navy-900">PNG Bill Details</h2>
                                <span className="bg-red-100 text-red-700 font-bold text-sm px-4 py-2 rounded-full">UNPAID</span>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-6 mb-6 space-y-3">
                                {[['Connection No.', pngNumber], ['Name', 'Rahul Sharma'], ['Bill Period', 'Feb 2026'], ['Due Date', '12 March 2026']].map(([k, v]) => (
                                    <div key={k} className="flex justify-between text-lg"><span className="text-gray-500">{k}</span><span className="font-semibold text-navy-900">{v}</span></div>
                                ))}
                            </div>

                            {anomaly && (
                                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-6 flex items-start justify-between">
                                    <div className="flex gap-3"><div className="bg-red-100 p-2 rounded-xl text-red-600"><AlertTriangle size={24} /></div><div><p className="font-bold text-red-700 text-lg">AI Anomaly Detected</p><p className="text-red-600 text-sm mt-0.5">{anomaly.warning}</p></div></div>
                                    <button className="bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-red-700 transition-colors shadow-sm">{anomaly.action}</button>
                                </motion.div>
                            )}

                            <div className="border-t-2 border-dashed border-gray-200 pt-6 mb-8">
                                <div className="flex justify-between text-3xl font-bold"><span className="text-navy-900">Total Amount</span><span className="text-red-600">₹1200.50</span></div>
                            </div>
                            <button onClick={() => {
                                addPoints(500, 'Gas Bill Paid On Time');
                                generateDigitalSignature(`TXN${Date.now()}`, 'USR789').then(hash => { setReceiptHash(hash); setStep('success'); confetti({ particleCount: 150, spread: 70, origin: { y: 0.6 } }); });
                            }} className="w-full bg-navy-700 hover:bg-navy-600 text-white py-6 rounded-2xl text-2xl font-bold transition-colors">Pay Now</button>
                        </motion.div>
                    )}

                    {step === 'payment' && (
                        <motion.div key="payment" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl p-12 mt-6 max-w-2xl mx-auto">
                            <h2 className="text-3xl font-display text-navy-900 mb-8">Payment</h2>
                            <div className="bg-orange-50 border border-orange-200 rounded-2xl p-6 mb-8 flex justify-between items-center">
                                <div>
                                    <p className="text-gray-600">LPG Cylinder {cylinderType}kg</p>
                                    <p className="font-bold text-navy-900 text-2xl mt-1">₹{cylinderPrice.toFixed(2)}</p>
                                </div>
                                <Flame size={40} className="text-orange-500" />
                            </div>
                            <div className="space-y-3 mb-8">
                                {['UPI / QR Code', 'Debit / Credit Card', 'Net Banking', 'Cash at Counter'].map(method => (
                                    <button key={method}
                                        className="w-full flex items-center gap-4 p-5 rounded-2xl border-2 border-gray-200 hover:border-orange-400 text-left transition-all">
                                        <div className="w-5 h-5 rounded-full border-2 border-gray-300" />
                                        <span className="font-semibold text-navy-900">{method}</span>
                                    </button>
                                ))}
                            </div>
                            <button onClick={handlePayment} disabled={loading}
                                className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white py-6 rounded-2xl text-2xl font-bold transition-colors flex items-center justify-center gap-3 mt-4">
                                {loading ? <><Loader size={28} className="animate-spin" /> Processing...</> : 'Confirm Payment'}
                            </button>
                            <button onClick={handleReset} className="w-full mt-6 text-gray-400 hover:text-navy-600 text-lg text-center">Cancel Payment</button>
                        </motion.div>
                    )}

                </AnimatePresence>

                {/* AI VISIION SCANNER OVERLAY */}
                <VisionScanner
                    isOpen={showScanner}
                    onClose={() => setShowScanner(false)}
                    type="gas"
                    onScan={(data) => {
                        setPngNumber(data.consumerNumber);
                        // Optional auto-fetch could go here
                    }}
                />
            </div>
        </div>
    );
};
