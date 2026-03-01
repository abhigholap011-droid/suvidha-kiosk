import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AppShell } from './components/layout/AppShell';

import { WelcomeScreen } from './screens/WelcomeScreen';
import { LanguageSelectionScreen } from './screens/LanguageSelectionScreen';
import { AuthScreen } from './screens/AuthScreen';
import { DashboardScreen } from './screens/DashboardScreen';
import { ServicesHubScreen } from './screens/ServicesHubScreen';
import { PaymentScreen } from './screens/PaymentScreen';
import { TrackApplicationScreen } from './screens/TrackApplicationScreen';

// Service Hubs
import { ElectricityHub } from './screens/services/ElectricityHub';
import { GasHub } from './screens/services/GasHub';
import { WaterHub } from './screens/services/WaterHub';
import { PropertyTaxHub } from './screens/services/PropertyTaxHub';
import { WasteHub } from './screens/services/WasteHub';
import { CertificatesHub } from './screens/services/CertificatesHub';
import { TransportHub } from './screens/services/TransportHub';
import { ComingSoonHub } from './screens/services/ComingSoonHub';
import React from 'react';

class ErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: any }> {
    constructor(props: any) { super(props); this.state = { hasError: false, error: null }; }
    static getDerivedStateFromError(error: any) { return { hasError: true, error }; }
    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-red-50 p-10 flex flex-col items-center justify-center font-mono">
                    <div className="bg-white p-8 rounded-2xl shadow-2xl border-2 border-red-500 max-w-4xl w-full select-text">
                        <h1 className="text-3xl font-bold text-red-600 mb-4">💥 Application Crashed</h1>
                        <p className="mb-4 text-gray-700 text-lg">Please copy this error and send it to the AI agent:</p>
                        <div className="bg-red-900 text-red-100 p-6 rounded-xl overflow-auto text-sm leading-relaxed">
                            <div className="font-bold text-lg mb-2">{String(this.state.error)}</div>
                            <pre className="whitespace-pre-wrap">{this.state.error?.stack}</pre>
                        </div>
                        <button onClick={() => { localStorage.clear(); window.location.href = '/'; }} className="mt-6 bg-red-600 text-white px-6 py-3 rounded-lg font-bold">Clear Cache & Reset</button>
                    </div>
                </div>
            );
        }
        return this.props.children;
    }
}

function App() {
    return (
        <BrowserRouter>
            <Routes>
                {/* Public routes */}
                <Route path="/" element={<WelcomeScreen />} />
                <Route path="/language" element={<LanguageSelectionScreen />} />
                <Route path="/auth/*" element={<AuthScreen />} />

                {/* App routes inside AppShell */}
                <Route element={<ErrorBoundary><AppShell /></ErrorBoundary>}>
                    <Route path="/dashboard" element={<DashboardScreen />} />
                    <Route path="/services" element={<ServicesHubScreen />} />

                    {/* Utility Services — fully implemented */}
                    <Route path="/services/electricity" element={<ElectricityHub />} />
                    <Route path="/services/gas" element={<GasHub />} />
                    <Route path="/services/water" element={<WaterHub />} />
                    <Route path="/services/property" element={<PropertyTaxHub />} />
                    <Route path="/services/waste" element={<WasteHub />} />
                    <Route path="/services/certificates" element={<CertificatesHub />} />
                    <Route path="/services/transport" element={<TransportHub />} />

                    {/* Civic services — Coming Soon pages */}
                    <Route path="/services/:serviceId" element={<ComingSoonHub />} />

                    {/* Other screens */}
                    <Route path="/payment" element={<PaymentScreen />} />
                    <Route path="/track" element={<TrackApplicationScreen />} />
                    <Route path="/profile" element={<ProfilePage />} />
                    <Route path="/help" element={<HelpPage />} />
                </Route>

                {/* Catch-all → dashboard (not home, so auth users aren't kicked out) */}
                <Route path="*" element={<Navigate to="/dashboard" replace />} />
            </Routes>
        </BrowserRouter>
    );
}

// Inline simple pages for profile/help so no extra files needed
const ProfilePage = () => (
    <div className="max-w-2xl mx-auto p-10">
        <div className="bg-white rounded-3xl shadow-lg p-10 text-center border border-grey-200">
            <div className="w-24 h-24 bg-navy-100 rounded-full flex items-center justify-center mx-auto mb-6 text-5xl">👤</div>
            <h1 className="text-4xl font-display font-bold text-navy-900 mb-2">Citizen Profile</h1>
            <p className="text-xl text-gray-500 mb-6">नागरिक प्रोफ़ाइल</p>
            <div className="bg-gray-50 rounded-2xl p-6 text-left space-y-4">
                {[['Name', 'Ramesh Kumar Sharma'], ['Mobile', '+91 98765 43210'], ['Aadhaar', 'XXXX XXXX 0000'], ['Language', 'English / हिन्दी']].map(([k, v]) => (
                    <div key={k} className="flex justify-between text-lg border-b border-grey-100 pb-3">
                        <span className="text-gray-500">{k}</span>
                        <span className="font-semibold text-navy-900">{v}</span>
                    </div>
                ))}
            </div>
        </div>
    </div>
);

const HelpPage = () => (
    <div className="max-w-3xl mx-auto p-10">
        <h1 className="text-4xl font-display font-bold text-navy-900 mb-2 text-center">Help Center</h1>
        <p className="text-xl text-gray-500 mb-10 text-center">सहायता केंद्र</p>
        <div className="grid grid-cols-1 gap-6">
            {[
                { emoji: '📞', title: 'Toll-Free Helpline', desc: '1800-XXX-XXXX (24/7 Available)', color: 'bg-blue-50 border-blue-200' },
                { emoji: '⚡', title: 'Electricity Emergency', desc: 'MSEDCL: 1912 | BEST: 1916', color: 'bg-yellow-50 border-yellow-200' },
                { emoji: '💧', title: 'Water Emergency', desc: 'BMC Water: 1916', color: 'bg-blue-50 border-blue-200' },
                { emoji: '🔥', title: 'Gas Emergency', desc: 'MGL: 1800-266-9944 | IGL: 1800-419-9442', color: 'bg-red-50 border-red-200' },
                { emoji: '🚑', title: 'Ambulance', desc: '108 (Free)', color: 'bg-green-50 border-green-200' },
                { emoji: '🚒', title: 'Fire Brigade', desc: '101', color: 'bg-orange-50 border-orange-200' },
            ].map(({ emoji, title, desc, color }) => (
                <div key={title} className={`${color} border-2 rounded-2xl p-6 flex items-center gap-6`}>
                    <span className="text-4xl">{emoji}</span>
                    <div>
                        <h3 className="text-xl font-bold text-navy-900">{title}</h3>
                        <p className="text-gray-600 mt-1">{desc}</p>
                    </div>
                </div>
            ))}
        </div>
        <div className="mt-8 bg-navy-50 border-2 border-navy-200 rounded-2xl p-6 text-center">
            <p className="text-navy-700 font-semibold text-lg">🕒 Kiosk Operating Hours: 8:00 AM – 8:00 PM</p>
            <p className="text-navy-500 mt-1">Available 7 days a week including holidays</p>
        </div>
    </div>
);

export default App;
