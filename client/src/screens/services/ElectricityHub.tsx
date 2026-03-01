import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, Zap, FileText, Settings, ShieldAlert, CreditCard, CheckCircle, Loader, ScanLine, ShieldCheck, AlertTriangle } from 'lucide-react';
import VisionScanner from '../../components/ai/VisionScanner';
import { useGamificationStore } from '../../stores/gamificationStore';
import confetti from 'canvas-confetti';
import QRCode from 'react-qr-code';

const ELECTRICITY_SERVICES = [
    { id: 'pay_bill', label: 'Pay Electricity Bill', labelHi: 'बिजली बिल भुगतान', icon: CreditCard, color: 'bg-saffron-500' },
    { id: 'new_connection', label: 'New Connection', labelHi: 'नया कनेक्शन', icon: Zap, color: 'bg-navy-600' },
    { id: 'complaint', label: 'Lodge Complaint', labelHi: 'शिकायत दर्ज करें', icon: ShieldAlert, color: 'bg-red-500' },
    { id: 'load_change', label: 'Load Modification', labelHi: 'लोड संशोधन', icon: Settings, color: 'bg-blue-600' },
    { id: 'name_transfer', label: 'Name Transfer', labelHi: 'नाम स्थानांतरण', icon: FileText, color: 'bg-green-600' },
];

const MOCK_BILL = {
    consumerNo: '1029384756',
    name: 'Ramesh Kumar',
    address: 'Plot 45, Andheri West, Mumbai',
    billPeriod: 'Feb 2026',
    dueDate: '15 March 2026',
    amount: 2450.50,
    units: 312,
};

type Step = 'select' | 'form' | 'bill_preview' | 'payment' | 'success';

export const ElectricityHub: React.FC = () => {
    const navigate = useNavigate();
    const [selectedService, setSelectedService] = useState<string | null>(null);
    const [step, setStep] = useState<Step>('select');
    const [consumerNo, setConsumerNo] = useState('');
    const [billFound, setBillFound] = useState(false);
    const [loading, setLoading] = useState(false);
    const [paymentMethod, setPaymentMethod] = useState('upi');
    const [complaintText, setComplaintText] = useState('');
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

    const handleFetchBill = (overrideNo?: string | any) => {
        const no = typeof overrideNo === 'string' ? overrideNo : consumerNo;
        if (!no.trim()) return;
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setBillFound(true);
            // Mock history where average is ~1886. 2450.50 is > 1.30 * 1886
            const history = [1800, 1950, 1850, 2000, 1900, 1820];
            setAnomaly(checkAnomaly(MOCK_BILL.amount, history));
            setStep('bill_preview');
        }, 1500);
    };

    const handlePayNow = () => {
        setStep('payment');
    };

    const handleConfirmPayment = () => {
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            addPoints(500, 'Electricity Bill Paid On Time');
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
        setConsumerNo('');
        setBillFound(false);
    };

    const selectService = (id: string) => {
        setSelectedService(id);
        setStep('form');
    };

    if (step === 'success') {
        return (
            <div className="min-h-screen bg-navy-50 flex items-center justify-center p-8">
                <motion.div
                    initial={{ scale: 0.8, opacity: 0 }}
                    animate={{ scale: 1, opacity: 1 }}
                    className="bg-white rounded-3xl p-16 shadow-xl text-center max-w-xl w-full"
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', delay: 0.2 }}
                        className="w-28 h-28 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-8"
                    >
                        <CheckCircle size={64} className="text-green-500" />
                    </motion.div>
                    <h2 className="text-4xl font-display font-bold text-navy-900 mb-3">Payment Successful!</h2>
                    <p className="text-xl text-gray-500 mb-2">भुगतान सफल रहा</p>
                    <p className="text-gray-400 mb-10">₹{MOCK_BILL.amount.toFixed(2)} paid for {MOCK_BILL.billPeriod}</p>
                    <div className="bg-green-50 border border-green-200 rounded-2xl p-6 mb-8 text-left relative overflow-hidden">
                        <p className="text-sm text-green-700 font-semibold mb-1">Transaction ID</p>
                        <p className="font-mono text-green-900 text-lg">TXN{Date.now()}</p>
                        <div className="mt-4 pt-4 border-t border-green-200/50 pr-20">
                            <p className="text-xs text-green-700 font-bold mb-2 flex items-center gap-1"><ShieldCheck size={14} /> Gov Digital Signature (SHA-256)</p>
                            <p className="font-mono text-[10px] text-green-800 break-all">{receiptHash}</p>
                        </div>
                        <div className="absolute bottom-4 right-4 opacity-30 mix-blend-multiply">
                            <QRCode value={receiptHash || 'pending'} size={60} />
                        </div>
                    </div>
                    <div className="flex gap-4">
                        <button onClick={handleReset} className="flex-1 bg-navy-600 text-white py-5 rounded-2xl text-xl font-bold hover:bg-navy-500 transition-colors">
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
            <header className="bg-saffron-500 text-white p-8 rounded-b-[40px] shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
                <div className="relative z-10 flex items-center justify-between">
                    <button
                        onClick={() => step !== 'select' ? (step === 'form' ? handleReset() : setStep('form')) : navigate(-1)}
                        className="flex items-center gap-2 bg-white/20 hover:bg-white/30 p-4 rounded-xl backdrop-blur-sm transition-colors border border-white/20"
                    >
                        <ChevronLeft size={32} />
                        <span className="text-xl font-medium">Back / वापस</span>
                    </button>
                    <div className="flex items-center gap-6">
                        <div className="bg-white/20 p-4 rounded-2xl backdrop-blur-md border border-white/30">
                            <Zap size={48} className="text-white" />
                        </div>
                        <div className="text-right">
                            <h1 className="text-5xl font-display mb-1">Electricity Services</h1>
                            <p className="text-2xl text-white/90">विद्युत सेवाएँ</p>
                        </div>
                    </div>
                </div>
            </header>

            <div className="max-w-6xl mx-auto p-10">
                <AnimatePresence mode="wait">

                    {/* SERVICE SELECTION */}
                    {step === 'select' && (
                        <motion.div key="select" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            className="grid grid-cols-3 gap-8 mt-4">
                            <div className="col-span-3 mb-2">
                                <h2 className="text-3xl font-bold text-navy-900 border-b-2 border-grey-200 pb-4">Select a Service / सेवा चुनें</h2>
                            </div>
                            {ELECTRICITY_SERVICES.map((service, idx) => {
                                const Icon = service.icon;
                                return (
                                    <motion.button key={service.id}
                                        initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
                                        transition={{ delay: idx * 0.08 }}
                                        whileHover={{ scale: 1.04, y: -4 } as any}
                                        whileTap={{ scale: 0.97 }}
                                        onClick={() => selectService(service.id)}
                                        className="bg-white p-8 rounded-[28px] shadow-md border-2 border-transparent hover:border-saffron-400 flex items-center gap-5 group text-left transition-all"
                                    >
                                        <div className={`${service.color} p-4 rounded-xl text-white shadow-md`}><Icon size={36} /></div>
                                        <div>
                                            <h3 className="text-xl font-bold text-navy-900 group-hover:text-saffron-600">{service.label}</h3>
                                            <p className="text-sm text-gray-400 mt-1">{service.labelHi}</p>
                                        </div>
                                    </motion.button>
                                );
                            })}
                        </motion.div>
                    )}

                    {/* PAY BILL FORM */}
                    {step === 'form' && selectedService === 'pay_bill' && (
                        <motion.div key="pay_form" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl border border-grey-200 p-12 mt-6 max-w-2xl mx-auto">
                            <h2 className="text-3xl font-display text-navy-900 mb-8">Pay Electricity Bill</h2>
                            <label className="block text-lg font-bold text-navy-700 mb-3">Consumer Number / उपभोक्ता संख्या</label>
                            <div className="flex gap-4 mb-6">
                                <input
                                    type="text" value={consumerNo} onChange={e => setConsumerNo(e.target.value)}
                                    placeholder="Enter 10-digit consumer number"
                                    className="flex-1 text-3xl font-mono py-6 px-8 bg-gray-50 border-4 border-gray-200 rounded-2xl focus:border-saffron-500 outline-none transition-all"
                                />
                                <button onClick={() => setShowScanner(true)} className="px-6 bg-blue-100 text-blue-700 hover:bg-blue-200 rounded-2xl font-bold flex flex-col items-center justify-center gap-1 transition-colors">
                                    <ScanLine size={28} />
                                    <span className="text-xs">Scan Bill</span>
                                </button>
                            </div>
                            <button onClick={handleFetchBill} disabled={loading || !consumerNo.trim()}
                                className="w-full bg-saffron-500 hover:bg-saffron-600 disabled:opacity-50 text-white py-6 rounded-2xl text-2xl font-bold transition-colors flex items-center justify-center gap-3">
                                {loading ? <><Loader size={28} className="animate-spin" /> Fetching...</> : 'Fetch Bill Details'}
                            </button>
                            <button onClick={handleReset} className="w-full mt-4 text-gray-400 hover:text-navy-600 text-lg">Cancel</button>
                        </motion.div>
                    )}

                    {/* BILL PREVIEW */}
                    {step === 'bill_preview' && billFound && (
                        <motion.div key="bill" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl border border-grey-200 p-12 mt-6 max-w-2xl mx-auto">
                            <div className="flex items-center justify-between mb-8">
                                <h2 className="text-3xl font-display text-navy-900">Bill Details</h2>
                                <span className="bg-red-100 text-red-700 font-bold text-sm px-4 py-2 rounded-full">UNPAID</span>
                            </div>
                            <div className="bg-gray-50 rounded-2xl p-6 mb-6 space-y-3">
                                {[
                                    ['Consumer No.', MOCK_BILL.consumerNo],
                                    ['Name', MOCK_BILL.name],
                                    ['Bill Period', MOCK_BILL.billPeriod],
                                    ['Units Consumed', `${MOCK_BILL.units} kWh`],
                                    ['Due Date', MOCK_BILL.dueDate],
                                ].map(([k, v]) => (
                                    <div key={k} className="flex justify-between text-lg">
                                        <span className="text-gray-500">{k}</span>
                                        <span className="font-semibold text-navy-900">{v}</span>
                                    </div>
                                ))}
                            </div>

                            {anomaly && (
                                <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="bg-red-50 border border-red-200 rounded-2xl p-5 mb-6 flex items-start justify-between">
                                    <div className="flex gap-3">
                                        <div className="bg-red-100 p-2 rounded-xl text-red-600"><AlertTriangle size={24} /></div>
                                        <div>
                                            <p className="font-bold text-red-700 text-lg">AI Anomaly Detected</p>
                                            <p className="text-red-600 text-sm mt-0.5">{anomaly.warning}</p>
                                        </div>
                                    </div>
                                    <button className="bg-red-600 text-white px-5 py-2.5 rounded-xl font-bold hover:bg-red-700 transition-colors shadow-sm">
                                        {anomaly.action}
                                    </button>
                                </motion.div>
                            )}

                            <div className="border-t-2 border-dashed border-gray-200 pt-6 mb-8">
                                <div className="flex justify-between text-3xl font-bold">
                                    <span className="text-navy-900">Total Amount</span>
                                    <span className="text-saffron-600">₹{MOCK_BILL.amount.toFixed(2)}</span>
                                </div>
                            </div>
                            <button onClick={handlePayNow} className="w-full bg-navy-700 hover:bg-navy-600 text-white py-6 rounded-2xl text-2xl font-bold transition-colors">
                                Pay Now / अभी भुगतान करें
                            </button>
                        </motion.div>
                    )}

                    {/* PAYMENT METHOD */}
                    {step === 'payment' && (
                        <motion.div key="payment" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl border border-grey-200 p-12 mt-6 max-w-2xl mx-auto">
                            <h2 className="text-3xl font-display text-navy-900 mb-8">Choose Payment Method</h2>
                            <div className="space-y-4 mb-8">
                                {[
                                    { id: 'upi', label: 'UPI / QR Code', sub: 'GPay, PhonePe, Paytm, BHIM' },
                                    { id: 'card', label: 'Debit / Credit Card', sub: 'Visa, Mastercard, RuPay' },
                                    { id: 'netbanking', label: 'Net Banking', sub: 'All major banks supported' },
                                    { id: 'cash', label: 'Cash at Counter', sub: 'Pay in person to kiosk operator' },
                                ].map(opt => (
                                    <button key={opt.id} onClick={() => setPaymentMethod(opt.id)}
                                        className={`w-full flex items-center gap-4 p-5 rounded-2xl border-2 transition-all text-left ${paymentMethod === opt.id ? 'border-saffron-500 bg-saffron-50' : 'border-gray-200 hover:border-gray-300'}`}>
                                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${paymentMethod === opt.id ? 'border-saffron-500' : 'border-gray-400'}`}>
                                            {paymentMethod === opt.id && <div className="w-3 h-3 rounded-full bg-saffron-500" />}
                                        </div>
                                        <div>
                                            <p className="font-bold text-navy-900 text-lg">{opt.label}</p>
                                            <p className="text-gray-400 text-sm">{opt.sub}</p>
                                        </div>
                                    </button>
                                ))}
                            </div>
                            <div className="bg-gray-50 rounded-xl p-4 mb-6 flex justify-between text-xl font-bold">
                                <span>Total Payable</span>
                                <span className="text-saffron-600">₹{MOCK_BILL.amount.toFixed(2)}</span>
                            </div>
                            <button onClick={handleConfirmPayment} disabled={loading}
                                className="w-full bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white py-6 rounded-2xl text-2xl font-bold transition-colors flex items-center justify-center gap-3">
                                {loading ? <><Loader size={28} className="animate-spin" /> Processing...</> : `Confirm & Pay ₹${MOCK_BILL.amount.toFixed(2)}`}
                            </button>
                        </motion.div>
                    )}

                    {/* OTHER SERVICE FORMS */}
                    {step === 'form' && selectedService !== 'pay_bill' && (
                        <motion.div key="other_form" initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0 }}
                            className="bg-white rounded-3xl shadow-xl border border-grey-200 p-12 mt-6 max-w-2xl mx-auto">
                            <h2 className="text-3xl font-display text-navy-900 mb-8">
                                {ELECTRICITY_SERVICES.find(s => s.id === selectedService)?.label}
                            </h2>

                            {selectedService === 'complaint' && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-3">Describe Your Issue</label>
                                        <textarea value={complaintText} onChange={e => setComplaintText(e.target.value)} rows={5}
                                            placeholder="Describe the problem in detail..."
                                            className="w-full text-lg p-5 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-navy-500 outline-none resize-none" />
                                    </div>
                                    <button onClick={() => {
                                        addPoints(200, 'Electricity Complaint Filed');
                                        setStep('success');
                                    }} disabled={!complaintText.trim()}
                                        className="w-full bg-red-500 hover:bg-red-600 disabled:opacity-50 text-white py-5 rounded-2xl text-xl font-bold transition-colors">
                                        Submit Complaint
                                    </button>
                                </div>
                            )}

                            {selectedService !== 'complaint' && (
                                <div className="space-y-6">
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-3">Your Aadhaar Number</label>
                                        <input type="text" placeholder="XXXX XXXX XXXX"
                                            className="w-full text-2xl font-mono py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-navy-500 outline-none" />
                                    </div>
                                    <div>
                                        <label className="block text-lg font-bold text-navy-700 mb-3">Mobile Number</label>
                                        <input type="tel" placeholder="+91 XXXXX XXXXX"
                                            className="w-full text-2xl font-mono py-5 px-6 bg-gray-50 border-2 border-gray-200 rounded-2xl focus:border-navy-500 outline-none" />
                                    </div>
                                    <button onClick={() => setStep('success')}
                                        className="w-full bg-navy-700 hover:bg-navy-600 text-white py-5 rounded-2xl text-xl font-bold transition-colors">
                                        Submit Application
                                    </button>
                                </div>
                            )}

                            <button onClick={handleReset} className="w-full mt-4 text-gray-400 hover:text-navy-600 text-lg">← Back to Services</button>
                        </motion.div>
                    )}

                </AnimatePresence>

                {/* AI VISIION SCANNER OVERLAY */}
                <VisionScanner
                    isOpen={showScanner}
                    onClose={() => setShowScanner(false)}
                    type="electricity"
                    onScan={(data) => {
                        setConsumerNo(data.consumerNumber);
                        handleFetchBill(data.consumerNumber);
                    }}
                />
            </div>
        </div>
    );
};
