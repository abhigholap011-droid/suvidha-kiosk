import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronLeft, Construction } from 'lucide-react';

const SERVICE_NAMES: Record<string, { en: string; hi: string }> = {
    property: { en: 'Property Tax', hi: 'संपत्ति कर' },
    certificates: { en: 'Certificates', hi: 'प्रमाण पत्र' },
    health: { en: 'Health & Sanitation', hi: 'स्वास्थ्य और स्वच्छता' },
    complaints: { en: 'Grievance / Complaints', hi: 'शिकायत / समस्या' },
    transport: { en: 'Transport & Parking', hi: 'परिवहन और पार्किंग' },
    waste: { en: 'Waste Management', hi: 'कचरा प्रबंधन' },
    municipal: { en: 'Municipal Services', hi: 'नगरपालिका सेवाएं' },
};

export const ComingSoonHub: React.FC = () => {
    const navigate = useNavigate();
    const { serviceId } = useParams<{ serviceId: string }>();
    const service = SERVICE_NAMES[serviceId || ''] || { en: 'Service', hi: 'सेवा' };

    return (
        <div className="min-h-screen bg-navy-50 flex flex-col items-center justify-center p-8">
            <button
                onClick={() => navigate(-1)}
                className="absolute top-6 left-6 flex items-center gap-2 text-navy-700 bg-white p-4 rounded-xl shadow-sm border border-grey-200"
            >
                <ChevronLeft size={28} />
                <span className="text-lg font-medium">Back / वापस</span>
            </button>

            <motion.div
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-3xl p-16 shadow-xl border border-grey-100 text-center max-w-2xl w-full"
            >
                <div className="bg-saffron-50 w-28 h-28 rounded-full flex items-center justify-center mx-auto mb-8">
                    <Construction size={56} className="text-saffron-500" />
                </div>

                <h1 className="text-4xl font-display font-bold text-navy-900 mb-3">{service.en}</h1>
                <p className="text-2xl text-navy-500 mb-8">{service.hi}</p>

                <div className="bg-saffron-50 border-2 border-saffron-200 rounded-2xl p-6 mb-8">
                    <p className="text-xl font-semibold text-saffron-800">🚧 Coming Soon / जल्द आ रहा है</p>
                    <p className="text-saffron-700 mt-2">This service is being configured for your kiosk location.</p>
                    <p className="text-saffron-600 mt-1">यह सेवा आपके कियोस्क के लिए सक्रिय की जा रही है।</p>
                </div>

                <div className="flex gap-4 justify-center">
                    <button
                        onClick={() => navigate('/services')}
                        className="bg-navy-600 text-white px-10 py-4 rounded-2xl text-xl font-bold hover:bg-navy-500 transition-colors"
                    >
                        Back to Services
                    </button>
                    <button
                        onClick={() => navigate('/help')}
                        className="bg-white border-2 border-grey-200 text-navy-700 px-10 py-4 rounded-2xl text-xl font-bold hover:bg-grey-50 transition-colors"
                    >
                        Get Help
                    </button>
                </div>
            </motion.div>
        </div>
    );
};
