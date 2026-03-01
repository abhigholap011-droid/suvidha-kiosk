import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useTranslation } from 'react-i18next';
import { TrendingUp, Users, Receipt, Clock, ArrowUpRight, ArrowDownRight, Leaf } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer, Tooltip, XAxis } from 'recharts';

/* ─── Shimmer Loader ────────────────────────────────── */
const Shimmer: React.FC<{ w?: string; h?: string }> = ({ w = '100%', h = '20px' }) => (
    <div className="animate-pulse rounded-lg bg-gradient-to-r from-gray-200 via-gray-100 to-gray-200 bg-[length:200%_100%]" style={{ width: w, height: h }} />
);

/* ─── BentoCard ─────────────────────────────────────── */
const BentoCard: React.FC<{ title: string; icon: React.ElementType; color: string; children: React.ReactNode; className?: string }> = ({ title, icon: Icon, color, children, className = '' }) => (
    <motion.div
        whileHover={{ y: -4, boxShadow: '0 20px 40px rgba(0,0,0,0.08)' }}
        className={`bg-white/80 backdrop-blur-md border border-white/50 p-5 rounded-[1.5rem] shadow-lg transition-all group ${className}`}
    >
        <div className="flex items-center gap-2.5 mb-4">
            <div className={`p-2 rounded-xl ${color}`}><Icon size={18} /></div>
            <h3 className="font-bold text-gray-800 text-sm">{title}</h3>
        </div>
        {children}
    </motion.div>
);

/* ─── Data Generator ────────────────────────────────── */
function generateData() {
    const now = new Date();
    return Array.from({ length: 12 }, (_, i) => {
        const t = new Date(now.getTime() - (11 - i) * 5 * 60000);
        return {
            time: t.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
            users: Math.floor(200 + Math.random() * 400),
            revenue: Math.floor(5000 + Math.random() * 15000),
        };
    });
}

/* ─── COMPONENT ─────────────────────────────────────── */
const LiveStats: React.FC = () => {
    const { t } = useTranslation();
    const [data, setData] = useState(generateData);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const timer = setTimeout(() => setLoading(false), 1200);
        return () => clearTimeout(timer);
    }, []);

    // Simulate live data updates
    useEffect(() => {
        const interval = setInterval(() => {
            setData(prev => {
                const next = [...prev.slice(1)];
                const now = new Date();
                next.push({
                    time: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
                    users: Math.floor(200 + Math.random() * 400),
                    revenue: Math.floor(5000 + Math.random() * 15000),
                });
                return next;
            });
        }, 5000);
        return () => clearInterval(interval);
    }, []);

    const latestUsers = data[data.length - 1]?.users || 0;
    const prevUsers = data[data.length - 2]?.users || latestUsers;
    const usersTrend = latestUsers - prevUsers;

    const stats = [
        { label: t('dashboard.all_services') || 'Services', value: '6', sub: 'Active', icon: Receipt, color: 'text-saffron-500 bg-saffron-50', trend: null },
        { label: 'Citizens Online', value: latestUsers.toString(), sub: 'Live', icon: Users, color: 'text-blue-500 bg-blue-50', trend: usersTrend },
        { label: 'Avg Response', value: '1.2s', sub: 'AI Chat', icon: Clock, color: 'text-green-500 bg-green-50', trend: null },
        { label: 'Carbon Saved', value: '14.2', sub: 'kg CO₂', icon: Leaf, color: 'text-emerald-600 bg-emerald-50', trend: 2.1 },
    ];

    return (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
            {/* Stat Cards */}
            {stats.map((stat, idx) => (
                <BentoCard key={idx} title={stat.label} icon={stat.icon} color={stat.color}>
                    {loading ? (
                        <div className="space-y-2"><Shimmer h="32px" w="60%" /><Shimmer h="14px" w="40%" /></div>
                    ) : (
                        <div className="flex items-end justify-between">
                            <div>
                                <motion.p
                                    key={stat.value}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    className="text-3xl font-black text-navy-900 tracking-tight"
                                >
                                    {stat.value}
                                </motion.p>
                                <p className="text-xs text-gray-400 font-semibold mt-0.5 flex items-center gap-1">
                                    <span className="w-1.5 h-1.5 rounded-full bg-green-400 animate-pulse" /> {stat.sub}
                                </p>
                            </div>
                            {stat.trend !== null && (
                                <div className={`flex items-center gap-0.5 text-xs font-bold ${stat.trend >= 0 ? 'text-green-500' : 'text-red-500'}`}>
                                    {stat.trend >= 0 ? <ArrowUpRight size={14} /> : <ArrowDownRight size={14} />}
                                    {Math.abs(stat.trend)}
                                </div>
                            )}
                        </div>
                    )}
                </BentoCard>
            ))}

            {/* Live Chart */}
            <BentoCard title="Live Traffic" icon={TrendingUp} color="text-purple-500 bg-purple-50" className="md:col-span-4">
                {loading ? (
                    <Shimmer h="120px" />
                ) : (
                    <div className="mt-1">
                        <ResponsiveContainer width="100%" height={120}>
                            <AreaChart data={data}>
                                <defs>
                                    <linearGradient id="colorUsers" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                                        <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="time" tick={{ fontSize: 10, fill: '#9ca3af' }} axisLine={false} tickLine={false} />
                                <Tooltip
                                    contentStyle={{ background: 'rgba(255,255,255,0.95)', backdropFilter: 'blur(10px)', border: '1px solid #e5e7eb', borderRadius: '12px', fontSize: '12px', fontWeight: 600, boxShadow: '0 10px 30px rgba(0,0,0,0.1)' }}
                                    labelStyle={{ fontWeight: 800, color: '#1e293b', marginBottom: 4 }}
                                />
                                <Area type="monotone" dataKey="users" stroke="#3b82f6" strokeWidth={2.5} fill="url(#colorUsers)" animationDuration={800} dot={false} />
                            </AreaChart>
                        </ResponsiveContainer>
                        <div className="flex items-center justify-between mt-2 px-1">
                            <p className="text-[10px] text-gray-400 font-medium">Updates every 5 seconds</p>
                            <div className="flex items-center gap-1.5">
                                <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                                <span className="text-[10px] text-blue-500 font-bold">LIVE</span>
                            </div>
                        </div>
                    </div>
                )}
            </BentoCard>
        </div>
    );
};

export default LiveStats;
