/** @type {import('tailwindcss').Config} */
export default {
    content: [
        "./index.html",
        "./src/**/*.{js,ts,jsx,tsx}",
    ],
    theme: {
        extend: {
            colors: {
                navy: {
                    50: '#F4F6FD',
                    100: '#E8EDF8',
                    200: '#A8B8F2',
                    300: '#6A84E8',
                    400: '#3A5AD4',
                    500: '#2040B8',
                    600: '#1A2F8A',
                    700: '#132161',
                    800: '#0D1A4A',
                    900: '#0A0F2C',
                },
                saffron: {
                    100: '#FFF2E0',
                    300: '#FFB366',
                    400: '#FF9933',
                    500: '#FF7A00',
                    600: '#CF6200',
                },
                green: {
                    100: '#E8F7E8',
                    400: '#20AD14',
                    500: '#138808',
                    700: '#0A5E0A',
                },
                chakra: '#000080',
                success: {
                    DEFAULT: '#16A34A',
                    light: '#DCFCE7',
                },
                warning: {
                    DEFAULT: '#D97706',
                    light: '#FEF3C7',
                },
                error: {
                    DEFAULT: '#DC2626',
                    light: '#FEE2E2',
                },
                info: {
                    DEFAULT: '#0284C7',
                    light: '#E0F2FE',
                },
                grey: {
                    50: '#F9FAFB',
                    100: '#F3F4F6',
                    200: '#E5E7EB',
                    300: '#D1D5DB',
                    400: '#9CA3AF',
                    500: '#6B7280',
                    600: '#4B5563',
                    700: '#374151',
                    800: '#1F2937',
                    900: '#111827',
                }
            },
            fontFamily: {
                display: ['Yatra One', 'Noto Serif Devanagari', 'serif'],
                heading: ['Mukta', 'Noto Sans', 'sans-serif'],
                body: ['Hind', 'Noto Sans', 'Noto Sans Devanagari', 'sans-serif'],
                mono: ['JetBrains Mono', 'Courier New', 'monospace'],
            },
            backgroundImage: {
                'gradient-primary': 'linear-gradient(135deg, #0D1A4A 0%, #1A2F8A 50%, #2040B8 100%)',
                'gradient-hero': 'linear-gradient(180deg, #0A0F2C 0%, #132161 60%, #1A2F8A 100%)',
                'gradient-saffron': 'linear-gradient(135deg, #FF7A00 0%, #FF9933 100%)',
                'gradient-success': 'linear-gradient(135deg, #0A5E0A 0%, #16A34A 100%)',
                'gradient-card': 'linear-gradient(145deg, #FFFFFF 0%, #F4F6FD 100%)',
                'gradient-shimmer': 'linear-gradient(90deg, transparent 0%, rgba(255,255,255,0.6) 50%, transparent 100%)',
            },
            boxShadow: {
                'glow-blue': '0 0 40px rgba(32, 64, 184, 0.35)',
                'glow-saffron': '0 0 40px rgba(255, 153, 51, 0.35)',
                'glow-green': '0 0 40px rgba(19, 136, 8, 0.35)',
            },
        }
    },
    plugins: [],
}
