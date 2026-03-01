import React from 'react';
import { Home, Compass, MapPin, User, Info } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export const BottomNav: React.FC = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { t } = useTranslation();

    const navItems = [
        { icon: Home, labelKey: 'nav.home', path: '/dashboard' },
        { icon: Compass, labelKey: 'nav.services', path: '/services' },
        { icon: MapPin, labelKey: 'nav.track', path: '/track' },
        { icon: User, labelKey: 'nav.profile', path: '/profile' },
        { icon: Info, labelKey: 'nav.help', path: '/help' },
    ];

    return (
        <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white border-t border-grey-200 flex justify-between px-8 z-50 shadow-[0_-4px_12px_rgba(0,0,0,0.05)]">
            {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname.startsWith(item.path);

                return (
                    <button
                        key={item.labelKey}
                        onClick={() => navigate(item.path)}
                        className={`flex flex-col items-center justify-center w-20 transition-colors duration-200
              ${isActive ? 'text-navy-600' : 'text-grey-500 hover:text-navy-400'}
            `}
                    >
                        <div className={`p-1.5 rounded-full ${isActive ? 'bg-navy-50' : ''}`}>
                            <Icon size={24} strokeWidth={isActive ? 2.5 : 2} />
                        </div>
                        <span className={`text-[10px] uppercase tracking-wider font-semibold mt-1 ${isActive ? 'text-navy-600' : ''}`}>
                            {t(item.labelKey)}
                        </span>
                    </button>
                );
            })}
        </nav>
    );
};
