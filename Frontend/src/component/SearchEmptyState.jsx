import React, { useEffect, useState, useRef } from 'react';
import { Globe, Clock, MapPin, ArrowRight, Command, Search, X, Plus, Trash2 } from 'lucide-react';
import Globe3D from './Globe3D';
import { useSelector } from 'react-redux';
import axios_Client from '../utils/axios';
import toast from 'react-hot-toast';
import LocationSaveModal from './LocationSaveModal';

const SearchEmptyState = ({ onQuerySelect }) => {
    const { user } = useSelector((state) => state.auth);

    const mockRecentSearches = [
        "Indian Ocean Temperature",
        "Pacific Salinity Analysis",
        "Gulf Stream Currents",
        "Red Sea Chlorophyll"
    ];

    const mockSavedLocations = [
        { name: "Maldives Basin", lat: 3.2, lon: 73.2 },
        { name: "Bay of Bengal", lat: 15.1, lon: 88.3 },
        { name: "Arabian Sea", lat: 18.5, lon: 65.4 }
    ];

    const [recentSearches, setRecentSearches] = useState(mockRecentSearches);
    const [savedLocations, setSavedLocations] = useState(mockSavedLocations);

    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalMode, setModalMode] = useState('manual'); 
    const [modalInitialData, setModalInitialData] = useState(null);

    const [globeCenter, setGlobeCenter] = useState({ lat: 0, lon: 78, zoom: 1.5 });
    const [previewMarker, setPreviewMarker] = useState(null);

    const globeRef = useRef(null);

    useEffect(() => {
        if (user) {
            fetchUserData();
        } else {
            setRecentSearches(mockRecentSearches);
            setSavedLocations(mockSavedLocations);
        }
    }, [user]);

    const fetchUserData = async () => {
        try {
            const [recentRes, savedRes] = await Promise.all([
                axios_Client.get('/user/recent-search'),
                axios_Client.get('/user/saved-location')
            ]);

            if (recentRes.data.success) {
                setRecentSearches(recentRes.data.recentSearches.map(item => item.query));
            }
            if (savedRes.data.success) {
                setSavedLocations(savedRes.data.savedLocations);
            }
        } catch (error) {
            console.error("Error fetching user data:", error);
        }
    };

    const handleClearHistory = async () => {
        if (!user) {
            toast.error("Please sign in to manage your search history.", { icon: '🔒' });
            return;
        }

        try {
            await axios_Client.delete('/user/recent-search');
            setRecentSearches([]);
            toast.success("Search history cleared");
        } catch (error) {
            toast.error("Failed to clear history");
        }
    };

    const handleRemoveRecentSearch = async (e, term) => {
        e.stopPropagation();
        if (!user) return;
        try {
            await axios_Client.delete(`/user/recent-search/${encodeURIComponent(term)}`);
            setRecentSearches(prev => prev.filter(t => t !== term));
            toast.success("Removed from history");
        } catch (error) {
            console.error("Error removing recent search:", error);
            toast.error("Failed to remove");
        }
    };

    const handleAddLocationClick = () => {
        if (!user) {
            toast.error("Please sign in to save locations.", { icon: '🔒' });
            return;
        }
        setModalMode('manual');
        setModalInitialData(null);
        setIsModalOpen(true);
    };

    const handleSaveLocation = async (data) => {
        try {
            await axios_Client.post('/user/saved-location', data);
            toast.success("Location saved successfully!");
            fetchUserData(); 
        } catch (error) {
            console.error("Error saving location:", error);
            toast.error("Failed to save location.");
        }
    };

    const handleRemoveSavedLocation = async (e, id) => {
        e.stopPropagation();
        if (!user) return;
        try {
            await axios_Client.delete(`/user/saved-location/${id}`);
            setSavedLocations(prev => prev.filter(l => l._id !== id));
            toast.success("Location removed");
        } catch (error) {
            console.error("Error removing saved location:", error);
            toast.error("Failed to remove");
        }
    };

    const scrollToGlobe = () => {
        if (globeRef.current) {
            globeRef.current.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    };

    const handlePreviewLocation = (data) => {
        setGlobeCenter({ lat: data.lat, lon: data.lon, zoom: 3 });
        setPreviewMarker({ lat: data.lat, lon: data.lon });
        scrollToGlobe();
    };

    const handleGlobeQuery = (data) => {
        if (onQuerySelect) {
            onQuerySelect(`Ocean conditions at ${Number(data.lat).toFixed(4)}, ${Number(data.lon).toFixed(4)}`);
        }
    };

    const handleGlobeSave = (data) => {
        if (!user) {
            toast.error("Please sign in to save locations.", { icon: '🔒' });
            return;
        }
        setModalMode('save');
        setModalInitialData({ lat: data.lat, lon: data.lon, name: '' });
        setIsModalOpen(true);
    };

    const featuredExplorations = [
        { title: "Global Warming Trends", desc: "Analyze rising sea surface temperatures.", icon: "🔥", query: "Global sea surface temperature trends" },
        { title: "Coral Reef Health", desc: "Check pH and temperature near reefs.", icon: "🪸", query: "pH and temperature near Great Barrier Reef" },
        { title: "Deep Sea Salinity", desc: "Explore salinity at 2000m depth.", icon: "🌊", query: "Salinity at 2000m depth in Atlantic" },
        { title: "Oxygen Minimum Zones", desc: "Identify low oxygen areas.", icon: "💨", query: "Dissolved oxygen below 20 µmol/kg" }
    ];

    return (
        <div className="w-full h-full flex flex-col items-center overflow-y-auto pb-20">

            <LocationSaveModal
                isOpen={isModalOpen}
                onClose={() => setIsModalOpen(false)}
                onSave={handleSaveLocation}
                onPreview={(data) => {
                    handlePreviewLocation(data);
                    setIsModalOpen(false);
                }}
                mode={modalMode}
                initialData={modalInitialData}
            />

            <div className="w-full max-w-5xl mx-auto mt-2 lg:mt-4 px-6 grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">

                <div ref={globeRef} className="relative flex items-center justify-center">
                    <div className="w-80 h-80 lg:w-96 lg:h-96 rounded-full overflow-hidden z-5 shadow-2xl border-4 border-white ring-4 ring-[#3C808B]/20 relative bg-[#022c43]">
                        
                        <div className="absolute inset-0 flex items-center justify-center pointer-events-auto">
                            <Globe3D
                                center={globeCenter}
                                className="w-full h-full relative bg-transparent"
                                onQuery={handleGlobeQuery}
                                onSave={handleGlobeSave}
                                marker={previewMarker}
                            />
                        </div>
                    </div>
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[28rem] h-[28rem] bg-[#3C808B]/10 rounded-full blur-3xl -z-0"></div>
                </div>

                <div className="flex flex-col gap-6 text-center lg:text-left">
                    <div>
                        <h1 className="text-4xl lg:text-5xl font-bold text-gray-800 mb-3">
                            Start exploring <br />
                            <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3C808B] to-[#2a5f68]">the ocean</span>
                        </h1>
                        <p className="text-lg text-gray-500">
                            Access real-time oceanographic data, visualize trends, and gain AI-powered insights.
                        </p>
                    </div>

                    <div className="space-y-4">
                        <div className="flex items-center gap-4 p-3 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="w-8 h-8 rounded-full bg-[#E8F1F2] text-[#3C808B] flex items-center justify-center font-bold">1</div>
                            <span className="text-gray-700 font-medium">Type a query or select a topic</span>
                        </div>
                        <div className="flex items-center gap-4 p-3 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="w-8 h-8 rounded-full bg-[#E8F1F2] text-[#3C808B] flex items-center justify-center font-bold">2</div>
                            <span className="text-gray-700 font-medium">Visualize data on 2D/3D maps</span>
                        </div>
                        <div className="flex items-center gap-4 p-3 rounded-xl bg-white border border-gray-100 shadow-sm hover:shadow-md transition-shadow">
                            <div className="w-8 h-8 rounded-full bg-[#E8F1F2] text-[#3C808B] flex items-center justify-center font-bold">3</div>
                            <span className="text-gray-700 font-medium">Get AI summaries & insights</span>
                        </div>
                    </div>

                    <div className="flex items-center justify-center lg:justify-start gap-2 text-sm text-gray-400 mt-2">
                        <Command className="w-4 h-4" />
                        <span>Press <kbd className="px-2 py-0.5 bg-gray-100 border border-gray-300 rounded text-xs font-sans">Ctrl K</kbd> to search</span>
                    </div>
                </div>
            </div>

            <div className="w-full max-w-5xl mx-auto mt-16 px-6 space-y-12">

                <div>
                    <div className="flex items-center gap-2 mb-4">
                        <span className="text-xl">🔥</span>
                        <h3 className="text-xl font-bold text-gray-800">Featured Explorations</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                        {featuredExplorations.map((item, idx) => (
                            <div
                                key={idx}
                                onClick={() => onQuerySelect && onQuerySelect(item.query)}
                                className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm hover:shadow-md hover:border-[#3C808B]/30 cursor-pointer transition-all group"
                            >
                                <div className="text-2xl mb-2">{item.icon}</div>
                                <h4 className="font-semibold text-gray-800 group-hover:text-[#3C808B] transition-colors">{item.title}</h4>
                                <p className="text-xs text-gray-500 mt-1">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>

                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <Clock className="w-5 h-5 text-gray-700" />
                            <h3 className="text-xl font-bold text-gray-800">Recent Searches</h3>
                        </div>
                        {(recentSearches.length > 0 || !user) && (
                            <button
                                onClick={handleClearHistory}
                                className="text-sm text-[#3C808B] hover:underline"
                            >
                                Clear All
                            </button>
                        )}
                    </div>

                    {recentSearches.length > 0 ? (
                        <div className="flex flex-wrap gap-3">
                            {recentSearches.map((term, idx) => (
                                <button
                                    key={idx}
                                    onClick={() => onQuerySelect && onQuerySelect(term)}
                                    className="px-4 py-2 bg-white border border-gray-200 rounded-full text-gray-600 hover:bg-[#E8F1F2] hover:text-[#3C808B] hover:border-[#3C808B]/20 transition-all text-sm font-medium flex items-center gap-2 group relative pr-8"
                                >
                                    {term}
                                    {user && (
                                        <span
                                            onClick={(e) => handleRemoveRecentSearch(e, term)}
                                            className="absolute right-1 opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 hover:text-red-500 rounded-full transition-all"
                                            title="Remove from history"
                                        >
                                            <X className="w-3 h-3" />
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-400 text-sm">No recent searches yet. Try a query above!</p>
                    )}
                </div>

                <div>
                    <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-2">
                            <MapPin className="w-5 h-5 text-[#3C808B]" />
                            <h3 className="text-xl font-bold text-gray-800">Saved Locations</h3>
                        </div>
                        <button
                            onClick={handleAddLocationClick}
                            className="p-1 rounded-full hover:bg-gray-100 text-[#3C808B]"
                            title="Add Location"
                        >
                            <Plus className="w-5 h-5" />
                        </button>
                    </div>

                    {savedLocations.length > 0 ? (
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                            {savedLocations.map((loc, idx) => (
                                <div key={idx} className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex items-center justify-between group hover:border-[#3C808B]/30 transition-all">
                                    <div onClick={() => handleGlobeQuery(loc)} className="cursor-pointer flex-1">
                                        <h4 className="font-semibold text-gray-800">{loc.name}</h4>
                                        <p className="text-xs text-gray-500">Lat: {loc.lat}, Lon: {loc.lon}</p>
                                    </div>
                                    <div className="flex items-center gap-1">
                                        {user && (
                                            <button
                                                onClick={(e) => handleRemoveSavedLocation(e, loc._id)}
                                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                                                title="Remove"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        )}
                                        <button
                                            onClick={() => handlePreviewLocation(loc)}
                                            className="p-2 bg-[#E8F1F2] text-[#3C808B] rounded-lg opacity-0 group-hover:opacity-100 transition-opacity hover:bg-[#3C808B] hover:text-white"
                                            title="Show on Globe"
                                        >
                                            <ArrowRight className="w-4 h-4" />
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-gray-400 text-sm">Save locations as you explore — they’ll appear here!</p>
                    )}
                </div>

            </div>
        </div>
    );
};

export default SearchEmptyState;
