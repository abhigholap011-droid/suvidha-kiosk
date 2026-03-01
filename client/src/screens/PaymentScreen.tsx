import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, CreditCard, Smartphone, Building, Printer, CheckCircle } from 'lucide-react';

type PaymentMethod = 'UPI' | 'CARD' | 'NETBANKING' | 'CASH';

export const PaymentScreen: React.FC = () => {
    const navigate = useNavigate();
    const [method, setMethod] = useState<PaymentMethod | null>(null);
    const [status, setStatus] = useState<'PENDING' | 'SUCCESS' | 'PRINTING'>('PENDING');

    const handlePayment = () => {
        setStatus('SUCCESS');
        // Simulate printing
        setTimeout(() => {
            setStatus('PRINTING');
            setTimeout(() => {
                navigate('/dashboard');
            }, 4000);
        }, 3000);
    };

    return (
        <div className="min-h-screen bg-navy-50 flex items-center justify-center p-8">
            {/* Background decorations */}
            <div className="absolute top-0 right-0 w-1/2 h-full bg-gradient-to-l from-navy-100 to-transparent opacity-50" />
            <div className="absolute -top-40 -right-40 w-[800px] h-[800px] bg-saffron-100 rounded-full blur-3xl opacity-20 pointer-events-none" />
            <div className="absolute -bottom-40 -left-40 w-[800px] h-[800px] bg-green-100 rounded-full blur-3xl opacity-20 pointer-events-none" />

            <button
                onClick={() => navigate(-1)}
                className="absolute top-10 left-10 flex items-center gap-2 text-navy-700 hover:text-navy-900 transition-colors bg-white p-4 rounded-xl shadow-sm border border-grey-200 z-10"
            >
                <ChevronLeft size={32} />
                <span className="text-xl font-medium">Back</span>
            </button>

            <motion.div
                layout
                className="bg-white w-full max-w-4xl rounded-[32px] shadow-2xl overflow-hidden relative z-10 border border-grey-100"
            >
                <div className="h-4 w-full flex">
                    <div className="flex-1 bg-saffron-400" />
                    <div className="flex-1 bg-white" />
                    <div className="flex-1 bg-green-500" />
                </div>

                <div className="flex flex-col md:flex-row h-full min-h-[600px]">
                    {/* Order Summary Sidebar */}
                    <div className="w-full md:w-1/3 bg-navy-900 text-white p-10 flex flex-col justify-between">
                        <div>
                            <h2 className="text-xl text-navy-300 font-medium mb-1">Make Payment</h2>
                            <h3 className="text-3xl font-display mb-8 tracking-wide">सुविधा / Pay</h3>

                            <div className="space-y-4 mb-8 border-b border-navy-700 pb-8">
                                <div className="flex justify-between items-center text-navy-200">
                                    <span>Consumer No.</span>
                                    <span className="font-mono text-white">1029384756</span>
                                </div>
                                <div className="flex justify-between items-center text-navy-200">
                                    <span>Service</span>
                                    <span className="text-white">Electricity Bill</span>
                                </div>
                                <div className="flex justify-between items-center text-navy-200">
                                    <span>Due Date</span>
                                    <span className="text-white">15 Mar 2026</span>
                                </div>
                            </div>

                            <div>
                                <div className="flex justify-between items-end mb-2">
                                    <span className="text-navy-200">Total Amount</span>
                                    <span className="text-5xl font-mono font-light tracking-tight text-saffron-400">₹2,450</span>
                                </div>
                                <div className="text-right text-sm text-navy-400">Includes all taxes and convenience fees</div>
                            </div>
                        </div>

                        <div className="flex justify-center mt-auto pt-8">
                            <img src="/assets/emblem-of-india-white.svg" alt="Emblem" className="w-16 h-16 opacity-30 invert" />
                        </div>
                    </div>

                    {/* Payment Methods */}
                    <div className="w-full md:w-2/3 p-12">
                        <AnimatePresence mode="wait">
                            {status === 'PENDING' && (
                                <motion.div
                                    key="methods"
                                    initial={{ opacity: 0, x: 20 }}
                                    animate={{ opacity: 1, x: 0 }}
                                    exit={{ opacity: 0, x: -20 }}
                                    className="space-y-6"
                                >
                                    <h3 className="text-3xl font-bold font-heading text-navy-900 mb-8">Select Payment Mode</h3>

                                    <div className="grid grid-cols-2 gap-4 auto-rows-fr">
                                        {[
                                            { id: 'UPI' as const, icon: Smartphone, label: 'UPI / QR Code', desc: 'Google Pay, PhonePe, Paytm' },
                                            { id: 'CARD' as const, icon: CreditCard, label: 'Debit / Credit Card', desc: 'Visa, Mastercard, RuPay' },
                                            { id: 'NETBANKING' as const, icon: Building, label: 'Net Banking', desc: 'All Indian Banks' },
                                            { id: 'CASH' as const, icon: CreditCard, label: 'Cash Payment', desc: 'Insert cash directly into kiosk' },
                                        ].map((btn) => {
                                            const Icon = btn.icon;
                                            const isSelected = method === btn.id;
                                            return (
                                                <div
                                                    key={btn.id}
                                                    onClick={() => setMethod(btn.id)}
                                                    className={`p-6 rounded-2xl border-2 cursor-pointer transition-all ${isSelected ? 'border-navy-600 bg-navy-50' : 'border-grey-200 bg-white hover:border-navy-300'
                                                        }`}
                                                >
                                                    <Icon size={32} className={`mb-4 ${isSelected ? 'text-navy-600' : 'text-grey-500'}`} />
                                                    <h4 className="text-xl font-bold text-navy-900">{btn.label}</h4>
                                                    <p className="text-sm text-grey-500 mt-1">{btn.desc}</p>
                                                </div>
                                            )
                                        })}
                                    </div>

                                    {method && (
                                        <motion.button
                                            initial={{ opacity: 0, y: 10 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            onClick={handlePayment}
                                            className="w-full mt-8 bg-success hover:bg-success-dark text-white text-2xl font-bold py-6 rounded-2xl shadow-lg hover:shadow-xl hover:-translate-y-1 transition-all"
                                        >
                                            Proceed to Pay
                                        </motion.button>
                                    )}
                                </motion.div>
                            )}

                            {status === 'SUCCESS' && (
                                <motion.div
                                    key="success"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex flex-col items-center justify-center h-full text-center"
                                >
                                    <div className="w-32 h-32 bg-success-light rounded-full flex items-center justify-center mb-8 shadow-inner">
                                        <CheckCircle className="w-20 h-20 text-success" strokeWidth={3} />
                                    </div>
                                    <h2 className="text-4xl font-display text-navy-900 mb-4">Payment Successful!</h2>
                                    <p className="text-2xl font-mono text-grey-600 mb-2">Txn ID: {Math.random().toString(36).substring(2, 12).toUpperCase()}</p>
                                    <p className="text-lg text-grey-500">Redirecting to generate receipt...</p>
                                </motion.div>
                            )}

                            {status === 'PRINTING' && (
                                <motion.div
                                    key="printing"
                                    initial={{ opacity: 0, scale: 0.9 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    className="flex flex-col items-center justify-center h-full text-center"
                                >
                                    <div className="relative mb-12">
                                        <Printer className="w-24 h-24 text-navy-600" />
                                        <motion.div
                                            className="absolute top-full left-1/2 -translate-x-1/2 w-16 h-20 bg-grey-100 border border-grey-300 rounded shadow-md mt-2"
                                            initial={{ y: -20, opacity: 0 }}
                                            animate={{ y: 0, opacity: 1 }}
                                            transition={{ duration: 2, repeat: Infinity }}
                                        />
                                    </div>
                                    <h2 className="text-4xl font-display text-navy-900 mb-4">Printing Receipt...</h2>
                                    <p className="text-2xl text-grey-600 mb-2">Please collect your receipt below.</p>
                                </motion.div>
                            )}
                        </AnimatePresence>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};
