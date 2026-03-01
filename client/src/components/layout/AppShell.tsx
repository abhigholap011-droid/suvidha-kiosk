import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';
import { EmergencyButton } from '../emergency/EmergencyButton';
import { useKioskStore } from '../../stores/kioskStore';
import { AnnouncementTicker } from '../ui/AnnouncementTicker';
import { SuvidhaAI } from '../ai/SuvidhaAI';
import { OfflineManager } from '../OfflineManager';

export const AppShell: React.FC = () => {
    const { announcements } = useKioskStore();

    return (
        <div className="flex flex-col h-screen overflow-hidden bg-navy-50">

            {/* Top Header Placeholder */}
            <header className="h-16 bg-navy-800 text-white flex items-center justify-between px-6 shadow-md z-20 relative">
                <div className="flex items-center gap-3">
                    <img src="/assets/emblem-of-india-white.svg" alt="Emblem" className="w-8 h-8 invert" />
                    <h1 className="text-xl font-bold font-display tracking-wider">SUVIDHA</h1>
                </div>
                <div className="flex items-center gap-4">
                    <div className="text-sm">Welcome, Guest</div>
                </div>
                {/* Tricolor Bar */}
                <div className="absolute bottom-0 left-0 right-0 flex h-1">
                    <div className="flex-1 bg-saffron-400" />
                    <div className="flex-1 bg-white" />
                    <div className="flex-1 bg-green-500" />
                </div>
            </header>

            <main className="flex-1 w-full h-full relative overflow-y-auto pb-24">
                {/* Global Announcement Ticker */}
                {announcements.length > 0 && (
                    <AnnouncementTicker announcements={announcements} />
                )}

                <OfflineManager />

                {/* Main Content Area */}
                <div className="h-full">
                    <Outlet />
                </div>

                {/* Global Floating Components */}
                <EmergencyButton className="fixed bottom-32 left-6 z-50" />
                <SuvidhaAI />
            </main>

            <BottomNav />
        </div>
    );
};
