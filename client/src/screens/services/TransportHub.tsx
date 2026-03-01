import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
    Bus, CreditCard, MapPin, Clock,
    AlertTriangle, CheckCircle2, ArrowRight, Navigation,
    Ticket, ParkingCircle, Bike, Train
} from 'lucide-react';

const ROUTES = [
    { no: '11', from: 'Andheri Station', to: 'Bandra Kurla Complex', next: '4 min', available: 48, color: 'bg-green-500' },
    { no: '37', from: 'Borivali Station', to: 'Dadar T.T.', next: '12 min', available: 23, color: 'bg-blue-500' },
    { no: 'AC-09', from: 'Ghatkopar', to: 'Nariman Point', next: '8 min', available: 55, color: 'bg-purple-500' },
    { no: '221', from: 'Mulund Naka', to: 'Thane Station', next: '17 min', available: 12, color: 'bg-orange-500' },
];

const PARKING_ZONES = [
    { name: 'Andheri Sub-Zone P1', type: 'Multi-level', total: 200, available: 45, price: '₹30/hr', distance: '0.3 km', status: 'open' },
    { name: 'BKC Complex Parking', type: 'Open Ground', total: 500, available: 220, price: '₹20/hr', distance: '0.8 km', status: 'open' },
    { name: 'Linking Road Mall P', type: 'Underground', total: 150, available: 3, price: '₹40/hr', distance: '1.2 km', status: 'filling' },
    { name: 'Station Road P2', type: 'Rooftop', total: 80, available: 0, price: '₹25/hr', distance: '0.5 km', status: 'full' },
];

const PASS_TYPES = [
    { type: 'Monthly Bus Pass', price: '₹450', validity: '30 days', perks: 'Unlimited rides on all BEST routes', icon: Bus, color: 'from-blue-500 to-blue-700' },
    { type: 'Metro Day Pass', price: '₹150', validity: '1 day', perks: 'Unlimited Metro rides across all lines', icon: Train, color: 'from-purple-500 to-purple-700' },
    { type: 'Student Pass', price: '₹200', validity: '30 days', perks: 'Bus + Metro for students (ID proof req.)', icon: Ticket, color: 'from-green-500 to-emerald-700' },
];

export const TransportHub: React.FC = () => {
    const navigate = useNavigate();
    const [activeTab, setActiveTab] = useState<'bus' | 'parking' | 'pass' | 'complaint'>('bus');

    const TABS = [
        { key: 'bus', label: 'Live Bus', icon: Bus },
        { key: 'parking', label: 'Parking', icon: ParkingCircle },
        { key: 'pass', label: 'Travel Pass', icon: CreditCard },
        { key: 'complaint', label: 'Complaint', icon: AlertTriangle },
    ];

    return (
        <div className="min-h-screen bg-slate-50">

            {/* ── HEADER ─── */}
            <div className="relative overflow-hidden bg-gradient-to-br from-indigo-900 via-indigo-800 to-violet-900">
                <img src="/svc-transport.png" alt="Transport"
                    className="absolute inset-0 w-full h-full object-cover"
                    style={{ filter: 'brightness(0.3) saturate(1.5)', mixBlendMode: 'luminosity' }} />
                <div className="absolute inset-0 bg-gradient-to-b from-indigo-900/60 to-slate-50" />
                <div className="relative z-10 max-w-7xl mx-auto px-8 pt-10 pb-24">
                    <button onClick={() => navigate('/services')}
                        className="flex items-center gap-2 text-white/70 hover:text-white mb-8 text-sm font-semibold transition-colors">
                        ← Back to Services
                    </button>
                    <div className="flex items-end justify-between">
                        <div>
                            <div className="inline-flex items-center gap-2 bg-indigo-500/30 border border-indigo-400/40 text-indigo-200 text-xs font-bold px-3 py-1.5 rounded-full mb-4">
                                <Navigation size={12} className="animate-pulse" /> Live Tracking Active
                            </div>
                            <h1 className="text-6xl font-display font-black text-white drop-shadow-2xl mb-2">
                                Transport &amp; Parking
                            </h1>
                            <p className="text-white/70 text-xl">परिवहन एवं पार्किंग सेवाएं</p>
                        </div>
                        <div className="flex gap-3 pb-1">
                            {[
                                { icon: Bus, label: 'Routes', value: '4+' },
                                { icon: ParkingCircle, label: 'Zones', value: '4' },
                                { icon: Bike, label: 'Autos', value: 'Live' },
                            ].map(({ icon: Icon, label, value }) => (
                                <div key={label} className="bg-white/15 backdrop-blur border border-white/20 rounded-2xl px-4 py-3 text-center text-white">
                                    <Icon size={20} className="mx-auto mb-1 text-indigo-200" />
                                    <p className="font-bold text-lg leading-none">{value}</p>
                                    <p className="text-white/50 text-xs mt-0.5">{label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* ── TABS ─── */}
            <div className="max-w-7xl mx-auto px-8 -mt-6 mb-8 relative z-10">
                <div className="flex gap-2 bg-white rounded-2xl shadow-xl border border-gray-100 p-2 w-fit">
                    {TABS.map(({ key, label, icon: Icon }) => (
                        <button key={key} onClick={() => setActiveTab(key as typeof activeTab)}
                            className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-bold text-sm transition-all ${activeTab === key ? 'bg-indigo-700 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}>
                            <Icon size={16} /> {label}
                        </button>
                    ))}
                </div>
            </div>

            {/* ── CONTENT ─── */}
            <div className="max-w-7xl mx-auto px-8 pb-16">
                <AnimatePresence mode="wait">

                    {/* BUS LIVE TRACKER */}
                    {activeTab === 'bus' && (
                        <motion.div key="bus" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
                            <div className="grid grid-cols-2 gap-6">
                                {ROUTES.map((route, idx) => (
                                    <motion.div key={route.no} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08 }}
                                        className="bg-white rounded-3xl shadow-md border border-gray-100 overflow-hidden hover:shadow-xl transition-all">
                                        <div className={`${route.color} p-4 flex items-center justify-between`}>
                                            <div className="flex items-center gap-3">
                                                <div className="bg-white/20 rounded-xl p-2">
                                                    <Bus size={20} className="text-white" />
                                                </div>
                                                <div>
                                                    <p className="text-white/70 text-xs">Route No.</p>
                                                    <p className="text-white font-black text-3xl leading-none">{route.no}</p>
                                                </div>
                                            </div>
                                            <div className="bg-white/20 backdrop-blur rounded-xl px-3 py-1.5 text-white text-sm font-bold">
                                                <Clock size={12} className="inline mr-1" />Next: {route.next}
                                            </div>
                                        </div>
                                        <div className="p-5">
                                            <div className="flex items-center gap-2 text-gray-700 mb-4">
                                                <MapPin size={14} className="text-gray-400 flex-shrink-0" />
                                                <span className="text-sm font-semibold">{route.from}</span>
                                                <ArrowRight size={14} className="text-gray-300 flex-shrink-0" />
                                                <span className="text-sm font-semibold">{route.to}</span>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="flex items-center gap-2">
                                                    <div className="flex gap-1">
                                                        {Array.from({ length: 5 }, (_, i) => (
                                                            <div key={i} className={`w-2 h-4 rounded-sm ${i < Math.ceil(route.available / 12) ? 'bg-green-400' : 'bg-gray-100'}`} />
                                                        ))}
                                                    </div>
                                                    <span className="text-xs text-gray-500">{route.available} seats</span>
                                                </div>
                                                <button className="bg-indigo-700 text-white text-xs font-bold px-4 py-2 rounded-xl hover:bg-indigo-600 transition-colors">
                                                    Track Live
                                                </button>
                                            </div>
                                        </div>
                                    </motion.div>
                                ))}
                            </div>
                        </motion.div>
                    )}

                    {/* PARKING */}
                    {activeTab === 'parking' && (
                        <motion.div key="parking" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            className="grid grid-cols-2 gap-6">
                            {PARKING_ZONES.map((zone, idx) => {
                                const pct = Math.round((zone.available / zone.total) * 100);
                                const statusColor = zone.status === 'open' ? 'text-green-600 bg-green-50' : zone.status === 'filling' ? 'text-amber-600 bg-amber-50' : 'text-red-600 bg-red-50';
                                return (
                                    <motion.div key={zone.name} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.08 }}
                                        className="bg-white rounded-3xl shadow-md border border-gray-100 p-6 hover:shadow-xl transition-all">
                                        <div className="flex items-start justify-between mb-4">
                                            <div>
                                                <h3 className="text-lg font-bold text-navy-900">{zone.name}</h3>
                                                <p className="text-sm text-gray-400 mt-0.5">{zone.type} · {zone.distance} away</p>
                                            </div>
                                            <span className={`text-xs font-bold px-3 py-1.5 rounded-full capitalize ${statusColor}`}>
                                                {zone.status === 'open' ? '✓ Open' : zone.status === 'filling' ? '△ Filling' : '✗ Full'}
                                            </span>
                                        </div>
                                        {/* Occupancy bar */}
                                        <div className="mb-4">
                                            <div className="flex justify-between text-sm mb-2">
                                                <span className="text-gray-500">Available: <strong className="text-navy-900">{zone.available}</strong> / {zone.total}</span>
                                                <span className="font-bold text-navy-900">{pct}% free</span>
                                            </div>
                                            <div className="h-2.5 bg-gray-100 rounded-full overflow-hidden">
                                                <div className={`h-full rounded-full transition-all ${pct > 30 ? 'bg-green-500' : pct > 10 ? 'bg-amber-500' : 'bg-red-500'}`}
                                                    style={{ width: `${pct}%` }} />
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className="text-xl font-bold text-navy-900">{zone.price}</span>
                                            <button disabled={zone.status === 'full'}
                                                className="bg-indigo-700 disabled:bg-gray-200 disabled:text-gray-400 text-white text-sm font-bold px-5 py-2.5 rounded-xl hover:bg-indigo-600 disabled:cursor-not-allowed transition-colors">
                                                {zone.status === 'full' ? 'No Space' : 'Reserve'}
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}

                    {/* TRAVEL PASS */}
                    {activeTab === 'pass' && (
                        <motion.div key="pass" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            className="grid grid-cols-3 gap-6">
                            {PASS_TYPES.map((pass, idx) => {
                                const Icon = pass.icon;
                                return (
                                    <motion.div key={pass.type} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: idx * 0.1 }}
                                        whileHover={{ y: -6 } as any}
                                        className={`bg-gradient-to-br ${pass.color} rounded-3xl p-7 text-white shadow-xl`}>
                                        <Icon size={32} className="mb-4 text-white/80" />
                                        <h3 className="text-xl font-bold mb-1">{pass.type}</h3>
                                        <p className="text-white/70 text-sm mb-6">{pass.perks}</p>
                                        <div className="flex items-end justify-between">
                                            <div>
                                                <p className="text-white/60 text-xs">Validity: {pass.validity}</p>
                                                <p className="text-4xl font-black mt-1">{pass.price}</p>
                                            </div>
                                            <button onClick={() => navigate('/payment')}
                                                className="bg-white/20 hover:bg-white/35 backdrop-blur border border-white/30 text-white font-bold px-5 py-2.5 rounded-xl transition-all flex items-center gap-2">
                                                Buy <ArrowRight size={16} />
                                            </button>
                                        </div>
                                    </motion.div>
                                );
                            })}
                        </motion.div>
                    )}

                    {/* COMPLAINT */}
                    {activeTab === 'complaint' && (
                        <motion.div key="complaint" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}
                            className="max-w-2xl">
                            <div className="bg-white rounded-3xl shadow-md border border-gray-100 p-8">
                                <h3 className="text-2xl font-bold text-navy-900 mb-6">Lodge a Transport Complaint</h3>
                                <div className="space-y-5">
                                    {[
                                        { label: 'Complaint Type', type: 'select', options: ['Bus Route Issue', 'Parking Damage', 'Traffic Signal Fault', 'Road Pothole', 'Other'] },
                                        { label: 'Location / Route', type: 'text', placeholder: 'e.g. Andheri Station route 11' },
                                        { label: 'Description', type: 'textarea', placeholder: 'Describe the issue clearly...' },
                                        { label: 'Contact Mobile', type: 'tel', placeholder: '10-digit mobile number' },
                                    ].map(field => (
                                        <div key={field.label}>
                                            <label className="block text-sm font-bold text-navy-800 mb-2">{field.label}</label>
                                            {field.type === 'select' ? (
                                                <select className="w-full py-3.5 px-4 bg-gray-50 border-2 border-gray-200 rounded-2xl outline-none text-navy-900 font-medium focus:border-indigo-500 focus:bg-white transition-all">
                                                    {field.options?.map(o => <option key={o}>{o}</option>)}
                                                </select>
                                            ) : field.type === 'textarea' ? (
                                                <textarea rows={4} placeholder={field.placeholder}
                                                    className="w-full py-3.5 px-4 bg-gray-50 border-2 border-gray-200 rounded-2xl outline-none text-navy-900 font-medium focus:border-indigo-500 focus:bg-white transition-all resize-none placeholder-gray-400" />
                                            ) : (
                                                <input type={field.type} placeholder={field.placeholder}
                                                    className="w-full py-3.5 px-4 bg-gray-50 border-2 border-gray-200 rounded-2xl outline-none text-navy-900 font-medium focus:border-indigo-500 focus:bg-white transition-all placeholder-gray-400" />
                                            )}
                                        </div>
                                    ))}
                                    <button className="w-full py-4 bg-indigo-700 hover:bg-indigo-600 text-white font-bold text-lg rounded-2xl shadow-lg transition-colors flex items-center justify-center gap-2">
                                        <CheckCircle2 size={20} /> Submit Complaint
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};
