import { create } from 'zustand';

interface KioskInfo {
    id: string;
    kioskCode: string;
    displayName: string;
    location: string;
    ward: string;
    city: string;
    state: string;
}

interface Announcement {
    id: string;
    text: string;
    textHi?: string;
    priority: 'NORMAL' | 'URGENT';
}

interface KioskStore {
    kioskInfo: KioskInfo | null;
    announcements: Announcement[];
    isOnline: boolean;
    setKioskInfo: (info: KioskInfo) => void;
    setOnlineStatus: (status: boolean) => void;
    setAnnouncements: (announcements: Announcement[]) => void;
}

export const useKioskStore = create<KioskStore>((set) => ({
    kioskInfo: {
        id: 'kiosk-001',
        kioskCode: 'MUM-ANDHERI-01',
        displayName: 'Andheri West Kiosk',
        location: 'Near Station',
        ward: 'K-West',
        city: 'Mumbai',
        state: 'Maharashtra',
    },
    announcements: [
        { id: '1', text: 'Water supply will be affected in K-West ward tomorrow from 10 AM to 4 PM.', textHi: 'कल सुबह 10 बजे से शाम 4 बजे तक पानी की आपूर्ति प्रभावित रहेगी।', priority: 'NORMAL' },
        { id: '2', text: 'Property tax deadline extended to 31st March.', textHi: 'संपत्ति कर की अंतिम तिथि 31 मार्च तक बढ़ा दी गई है।', priority: 'URGENT' },
    ],
    isOnline: true,
    setKioskInfo: (info) => set({ kioskInfo: info }),
    setOnlineStatus: (status) => set({ isOnline: status }),
    setAnnouncements: (announcements) => set({ announcements }),
}));
