import React from 'react';
import { AlertTriangle, Info } from 'lucide-react';

interface Announcement {
    id: string;
    text: string;
    textHi?: string;
    priority: 'NORMAL' | 'URGENT';
}

interface Props {
    announcements: Announcement[];
    className?: string;
}

export const AnnouncementTicker: React.FC<Props> = ({ announcements, className = '' }) => {
    if (!announcements || announcements.length === 0) return null;

    return (
        <div className={`h-10 bg-navy-900 text-white flex items-center overflow-hidden border-t border-navy-700 ${className}`}>
            <div className="bg-saffron-500 h-full px-4 flex items-center justify-center z-10 font-bold whitespace-nowrap shadow-lg uppercase text-sm tracking-wider">
                Notice / सूचना
            </div>
            <div className="flex-1 overflow-hidden relative h-full">
                <div className="absolute whitespace-nowrap h-full flex items-center animate-[ticker_30s_linear_infinite] pl-4">
                    {announcements.map((ann, i) => (
                        <div key={ann.id} className="flex items-center mx-8">
                            {ann.priority === 'URGENT' ? (
                                <AlertTriangle size={16} className="text-warning-light mr-2" />
                            ) : (
                                <Info size={16} className="text-info-light mr-2" />
                            )}
                            <span className={`font-medium ${ann.priority === 'URGENT' ? 'text-warning-light' : 'text-white'}`}>
                                {ann.text} {ann.textHi ? ` | ${ann.textHi}` : ''}
                            </span>
                            {i < announcements.length - 1 && <span className="mx-8 text-navy-400">•</span>}
                        </div>
                    ))}
                </div>
            </div>
            <style>{`
        @keyframes ticker {
          0% { transform: translateX(100%); }
          100% { transform: translateX(-100%); }
        }
      `}</style>
        </div>
    );
};
