import React, { useState, useEffect } from 'react';
import { X, MapPin, Globe, Save } from 'lucide-react';

const LocationSaveModal = ({ isOpen, onClose, onSave, onPreview, initialData, mode = 'save' }) => {
    const [name, setName] = useState('');
    const [lat, setLat] = useState('');
    const [lon, setLon] = useState('');

    useEffect(() => {
        if (isOpen) {
            if (initialData) {
                setLat(initialData.lat || '');
                setLon(initialData.lon || '');
                setName(initialData.name || '');
            } else {
                setName('');
                setLat('');
                setLon('');
            }
        }
    }, [isOpen, initialData]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onSave({ name, lat: parseFloat(lat), lon: parseFloat(lon) });
        onClose();
    };

    const handlePreview = () => {
        if (onPreview && lat && lon) {
            onPreview({ lat: parseFloat(lat), lon: parseFloat(lon) });
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md overflow-hidden border border-gray-100 animate-in fade-in zoom-in duration-200">

                <div className="bg-[#E8F1F2] px-6 py-4 flex items-center justify-between border-b border-gray-200">
                    <div className="flex items-center gap-2 text-[#3C808B]">
                        <MapPin className="w-5 h-5" />
                        <h3 className="font-bold text-lg">
                            {mode === 'manual' ? 'Add New Location' : 'Save Location'}
                        </h3>
                    </div>
                    <button onClick={onClose} className="text-gray-500 hover:text-gray-700 hover:bg-white/50 p-1 rounded-full transition-colors">
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">

                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Location Name</label>
                        <input
                            type="text"
                            required
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder="e.g., Great Barrier Reef"
                            className="w-full px-4 py-2 rounded-xl border border-gray-300 focus:border-[#3C808B] focus:ring-2 focus:ring-[#3C808B]/20 outline-none transition-all"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Latitude</label>
                            <input
                                type="number"
                                step="any"
                                required
                                value={lat}
                                onChange={(e) => setLat(e.target.value)}
                                readOnly={mode === 'save'}
                                className={`w-full px-4 py-2 rounded-xl border border-gray-300 outline-none transition-all ${mode === 'save' ? 'bg-gray-50 text-gray-500' : 'focus:border-[#3C808B] focus:ring-2 focus:ring-[#3C808B]/20'}`}
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">Longitude</label>
                            <input
                                type="number"
                                step="any"
                                required
                                value={lon}
                                onChange={(e) => setLon(e.target.value)}
                                readOnly={mode === 'save'}
                                className={`w-full px-4 py-2 rounded-xl border border-gray-300 outline-none transition-all ${mode === 'save' ? 'bg-gray-50 text-gray-500' : 'focus:border-[#3C808B] focus:ring-2 focus:ring-[#3C808B]/20'}`}
                            />
                        </div>
                    </div>

                    <div className="flex items-center gap-3 pt-2">
                        {mode === 'manual' && (
                            <button
                                type="button"
                                onClick={handlePreview}
                                className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#3C808B] text-[#3C808B] font-medium hover:bg-[#E8F1F2] transition-colors"
                            >
                                <Globe className="w-4 h-4" />
                                Show on Globe
                            </button>
                        )}
                        <button
                            type="submit"
                            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#3C808B] text-white font-medium hover:bg-[#2a5f68] shadow-lg shadow-[#3C808B]/20 transition-all"
                        >
                            <Save className="w-4 h-4" />
                            Save Location
                        </button>
                    </div>

                </form>
            </div>
        </div>
    );
};

export default LocationSaveModal;
