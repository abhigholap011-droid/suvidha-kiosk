import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft, CheckCircle, Clock, Truck, Home, Search } from 'lucide-react';

const TRACKING_STEPS = [
    { title: 'Application Submitted', date: '12 Mar 2026, 10:30 AM', status: 'completed', icon: CheckCircle },
    { title: 'Documents Verified', date: '13 Mar 2026, 02:15 PM', status: 'completed', icon: CheckCircle },
    { title: 'Field Inspection', date: '15 Mar 2026 (Expected)', status: 'current', icon: Truck },
    { title: 'Final Approval', date: 'Pending', status: 'upcoming', icon: Clock },
    { title: 'Connection Activated', date: 'Pending', status: 'upcoming', icon: Home },
];

export const TrackApplicationScreen: React.FC = () => {
    const navigate = useNavigate();

    return (
        <div className="min-h-screen bg-navy-50">
            <header className="bg-navy-800 text-white p-8 rounded-b-[40px] shadow-lg relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl -mr-20 -mt-20" />

                <div className="relative z-10 flex items-center justify-between">
                    <button
                        onClick={() => navigate(-1)}
                        className="flex items-center gap-2 bg-white/10 hover:bg-white/20 p-4 rounded-xl backdrop-blur-sm transition-colors cursor-pointer border border-white/10"
                    >
                        <ChevronLeft size={32} />
                        <span className="text-xl font-medium">Back</span>
                    </button>

                    <div className="text-right">
                        <h1 className="text-5xl font-display mb-2 drop-shadow-sm">Track Application</h1>
                        <p className="text-2xl font-heading text-white/70">आवेदन की स्थिति</p>
                    </div>
                </div>
            </header>

            <div className="max-w-4xl mx-auto p-12">
                <div className="bg-white rounded-3xl shadow-sm border border-grey-200 overflow-hidden">

                    <div className="p-8 border-b border-grey-100 bg-grey-50 flex items-center gap-6">
                        <div className="flex-1 relative">
                            <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-navy-300 w-8 h-8" />
                            <input
                                type="text"
                                defaultValue="ELEC/2026/10293"
                                placeholder="Enter Application Number"
                                className="w-full text-2xl font-mono py-5 pl-20 pr-6 border-2 border-grey-200 rounded-xl focus:border-navy-500 focus:ring-4 focus:ring-navy-500/10 outline-none transition-all"
                            />
                        </div>
                        <button className="bg-navy-600 text-white px-10 py-5 rounded-xl text-xl font-bold whitespace-nowrap hover:bg-navy-500 transition-colors shadow-md">
                            Track
                        </button>
                    </div>

                    <div className="p-12">
                        <div className="mb-12">
                            <h2 className="text-2xl font-bold text-navy-900">New Electricity Connection</h2>
                            <p className="text-lg text-grey-500 font-mono mt-1">Ref ID: ELEC/2026/10293</p>
                        </div>

                        <div className="relative">
                            {/* Stepper Line */}
                            <div className="absolute left-8 top-10 bottom-10 w-1.5 bg-grey-100 rounded-full" />
                            <div className="absolute left-8 top-10 h-1/2 w-1.5 bg-success rounded-full" />

                            <div className="space-y-10">
                                {TRACKING_STEPS.map((step, idx) => {
                                    const Icon = step.icon;
                                    const isCompleted = step.status === 'completed';
                                    const isCurrent = step.status === 'current';
                                    return (
                                        <motion.div
                                            key={idx}
                                            initial={{ opacity: 0, x: -20 }}
                                            animate={{ opacity: 1, x: 0 }}
                                            transition={{ delay: idx * 0.15 }}
                                            className="relative flex items-start gap-8 z-10"
                                        >
                                            <div className={`p-4 rounded-full border-4 shadow-sm flex-shrink-0 bg-white ${isCompleted ? 'border-success text-success' :
                                                    isCurrent ? 'border-navy-600 text-navy-600 bg-navy-50' :
                                                        'border-grey-200 text-grey-300'
                                                }`}>
                                                <Icon size={32} />
                                            </div>

                                            <div className="pt-2">
                                                <h4 className={`text-2xl font-bold font-heading ${isCompleted || isCurrent ? 'text-navy-900' : 'text-grey-400'
                                                    }`}>
                                                    {step.title}
                                                </h4>
                                                <p className={`text-lg mt-1 ${isCompleted ? 'text-grey-600' :
                                                        isCurrent ? 'text-navy-600 font-medium' :
                                                            'text-grey-400'
                                                    }`}>
                                                    {step.date}
                                                </p>
                                                {isCurrent && (
                                                    <div className="mt-4 bg-info-light border border-info/30 p-4 rounded-xl text-navy-800 flex items-start gap-3 w-[450px]">
                                                        <div className="bg-white p-2 text-info rounded-lg"><Truck size={24} /></div>
                                                        <div>
                                                            <p className="font-bold">Engineer Assigned</p>
                                                            <p className="text-sm/snug mt-1 opacity-80">Ramesh Singh (+91 98765 43210)</p>
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        </motion.div>
                                    )
                                })}
                            </div>
                        </div>

                    </div>
                </div>
            </div>
        </div>
    );
};
