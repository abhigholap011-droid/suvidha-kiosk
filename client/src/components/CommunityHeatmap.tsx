import React, { useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import { ThumbsUp, MapPin, Loader2, Navigation } from 'lucide-react';
import L from 'leaflet';

// Fix for default Leaflet markers in React
import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';
import { useGamificationStore } from '../stores/gamificationStore';

delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl: markerIcon2x,
    iconUrl: markerIcon,
    shadowUrl: markerShadow,
});

const MOCK_ISSUES = [
    { id: '1', title: 'Severe Potholes', type: 'Transport', lat: 19.1136, lng: 72.8697, votes: 145, status: 'Open', color: 'bg-orange-500' },
    { id: '2', title: 'Garbage Dump Overflow', type: 'Waste', lat: 19.0896, lng: 72.8656, votes: 98, status: 'In Progress', color: 'bg-green-500' },
    { id: '3', title: 'Water Pipe Burst', type: 'Water', lat: 19.0760, lng: 72.8777, votes: 230, status: 'Critical', color: 'bg-blue-500' },
    { id: '4', title: 'Streetlight Broken', type: 'Electricity', lat: 19.0550, lng: 72.8465, votes: 45, status: 'Open', color: 'bg-saffron-500' }
];

const CommunityHeatmap: React.FC = () => {
    const [issues, setIssues] = useState(MOCK_ISSUES);
    const [votingId, setVotingId] = useState<string | null>(null);
    const addPoints = useGamificationStore(state => state.addPoints);

    const handleVote = (id: string) => {
        setVotingId(id);
        setTimeout(() => {
            setIssues(prev => prev.map(issue =>
                issue.id === id ? { ...issue, votes: issue.votes + 1 } : issue
            ));
            setVotingId(null);
            addPoints(50, 'Upvoted a Civic Issue');
        }, 800);
    };

    return (
        <div className="bg-white rounded-[32px] shadow-lg border border-gray-100 p-8">
            <div className="flex justify-between items-center mb-6">
                <div>
                    <h2 className="text-2xl font-display font-bold text-navy-900 border-l-4 border-red-500 pl-3">
                        Hyper-Local Issue Heatmap
                    </h2>
                    <p className="text-gray-500 pl-4 mt-1">Community Pulse Map 📍</p>
                </div>
                <div className="flex gap-4">
                    <div className="flex items-center gap-2 text-sm bg-gray-50 px-3 py-1.5 rounded-full border border-gray-200">
                        <span className="w-3 h-3 rounded-full bg-red-500 animate-pulse"></span>
                        Live
                    </div>
                </div>
            </div>

            <div className="h-[400px] rounded-2xl overflow-hidden border-2 border-gray-100 shadow-inner z-0">
                <MapContainer
                    center={[19.0760, 72.8777]}
                    zoom={11}
                    style={{ height: '100%', width: '100%' }}
                    zoomControl={false}
                >
                    <TileLayer
                        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
                        url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
                    />

                    {issues.map((issue) => (
                        <Marker position={[issue.lat, issue.lng]} key={issue.id}>
                            <Popup className="custom-popup rounded-2xl">
                                <div className="p-1 min-w-[200px]">
                                    <div className={`text-xs font-bold text-white px-2 py-1 rounded-md inline-block mb-2 ${issue.color}`}>
                                        {issue.type}
                                    </div>
                                    <h3 className="font-bold text-navy-900 text-lg leading-tight mb-2">{issue.title}</h3>

                                    <div className="flex justify-between items-center mb-3 text-sm text-gray-500">
                                        <span className="flex items-center gap-1"><MapPin size={14} /> {issue.votes} Votes</span>
                                        <span className={`font-semibold ${issue.status === 'Critical' ? 'text-red-500' : 'text-orange-500'}`}>
                                            {issue.status}
                                        </span>
                                    </div>

                                    <button
                                        onClick={() => handleVote(issue.id)}
                                        disabled={votingId === issue.id}
                                        className="w-full bg-navy-50 hover:bg-navy-100 text-navy-700 font-bold py-2 rounded-xl flex items-center justify-center gap-2 transition-colors border border-navy-200"
                                    >
                                        {votingId === issue.id ? <Loader2 size={16} className="animate-spin" /> : <ThumbsUp size={16} />}
                                        {votingId === issue.id ? 'Voting...' : 'Upvote Issue'}
                                    </button>
                                </div>
                            </Popup>
                        </Marker>
                    ))}
                </MapContainer>
            </div>
            <div className="mt-4 flex flex-wrap gap-4 text-sm text-gray-600">
                <div className="flex items-center gap-2">
                    <Navigation size={16} className="text-saffron-500" />
                    Mumbai (Location active)
                </div>
                <div className="ml-auto flex gap-4">
                    <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-blue-500"></span> Water</span>
                    <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-orange-500"></span> Roads</span>
                    <span className="flex items-center gap-2"><span className="w-3 h-3 rounded-full bg-green-500"></span> Waste</span>
                </div>
            </div>
        </div>
    );
};

export default CommunityHeatmap;
