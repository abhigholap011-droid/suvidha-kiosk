import React, { useState, useEffect } from 'react';
import { WifiOff, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export const saveOfflineAction = (actionType: string, payload: any) => {
    try {
        const existing = JSON.parse(localStorage.getItem('offlineQueue') || '[]');
        existing.push({ id: Date.now(), type: actionType, payload, timestamp: new Date().toISOString() });
        localStorage.setItem('offlineQueue', JSON.stringify(existing));
        console.log(`[OFFLINE] Action saved: ${actionType}`);
    } catch (err) {
        console.error('Failed to save offline action', err);
    }
};

export const syncOfflineData = async () => {
    const queue = JSON.parse(localStorage.getItem('offlineQueue') || '[]');
    if (queue.length === 0) return;

    console.log(`[SYNC] Syncing ${queue.length} offline actions...`);

    // Simulate API sync delay
    await new Promise(r => setTimeout(r, 1500));

    // Clear queue after "sync"
    localStorage.removeItem('offlineQueue');
    console.log('[SYNC] Complete!');
};

export const OfflineManager: React.FC = () => {
    const [isOnline, setIsOnline] = useState(navigator.onLine);
    const [isSyncing, setIsSyncing] = useState(false);
    const [queueLength, setQueueLength] = useState(0);

    const checkQueue = () => {
        const queue = JSON.parse(localStorage.getItem('offlineQueue') || '[]');
        setQueueLength(queue.length);
    };

    useEffect(() => {
        const handleOnline = async () => {
            setIsOnline(true);
            checkQueue();
            const queue = JSON.parse(localStorage.getItem('offlineQueue') || '[]');
            if (queue.length > 0) {
                setIsSyncing(true);
                await syncOfflineData();
                setIsSyncing(false);
                setQueueLength(0);
            }
        };

        const handleOffline = () => {
            setIsOnline(false);
        };

        window.addEventListener('online', handleOnline);
        window.addEventListener('offline', handleOffline);

        // Initial check
        checkQueue();
        const interval = setInterval(checkQueue, 2000);

        return () => {
            window.removeEventListener('online', handleOnline);
            window.removeEventListener('offline', handleOffline);
            clearInterval(interval);
        };
    }, []);

    return (
        <AnimatePresence>
            {!isOnline && (
                <motion.div
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -50, opacity: 0 }}
                    className="fixed top-0 left-0 right-0 z-[999] bg-slate-800 text-white px-4 py-2 flex items-center justify-center gap-3 shadow-lg border-b border-slate-700"
                >
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-slate-700">
                        <WifiOff size={16} className="text-gray-300" />
                    </div>
                    <div>
                        <p className="text-sm font-bold">You are offline</p>
                        <p className="text-xs text-slate-300">
                            {queueLength > 0
                                ? `${queueLength} actions saved locally. Will sync when online.`
                                : `Kiosk mode active. Your inputs will be saved securely.`}
                        </p>
                    </div>
                </motion.div>
            )}

            {isSyncing && isOnline && (
                <motion.div
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    exit={{ y: -50, opacity: 0 }}
                    className="fixed top-0 left-0 right-0 z-[999] bg-green-600 text-white px-4 py-2 flex items-center justify-center gap-3 shadow-lg border-b border-green-700"
                >
                    <RefreshCw size={18} className="animate-spin text-green-100" />
                    <p className="text-sm font-bold tracking-wide">Syncing local changes to SUVIDHA Network...</p>
                </motion.div>
            )}
        </AnimatePresence>
    );
};
