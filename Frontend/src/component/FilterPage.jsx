import React, { useState } from 'react';
import { Filter, MapPin, Layers, Sliders, Calendar, ArrowDownUp } from 'lucide-react';

export default function FilterPage({
    parameters,
    activeFilters,
    toggleFilter,
    setMapCenter,
    resetMap,
    parameterBounds,
    valueFilters,
    setValueFilters
}) {
    const [lat, setLat] = useState('');
    const [lon, setLon] = useState('');

    const handleGoToLocation = (e) => {
        e.preventDefault();
        if (lat && lon) {
            setMapCenter(parseFloat(lat), parseFloat(lon), 8);
        }
    };

    const handleResetMap = () => {
        setLat('');
        setLon('');
        resetMap();
    };

    const handleRangeChange = (key, type, value) => {
        setValueFilters(prev => ({
            ...prev,
            [key]: {
                ...prev[key],
                [type]: Number(value)
            }
        }));
    };

    const formatDate = (timestamp) => {
        if (!timestamp) return '';
        return new Date(timestamp).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' });
    };

    const formatNumber = (num) => {
        if (num === undefined || num === null) return '';
        if (Number.isInteger(num)) return num.toString();
        return Number(num).toFixed(4);
    };

    return (
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden sticky top-24 flex flex-col max-h-[calc(100vh-8rem)]">
            
            <div className="bg-gradient-to-r from-[#3C808B]/10 to-transparent p-4 border-b border-gray-200 flex-shrink-0">
                <div className="flex items-center gap-2">
                    <Filter className="w-5 h-5 text-[#3C808B]" />
                    <h3 className="font-bold text-gray-800">Filters & Controls</h3>
                </div>
            </div>

            <div className="p-4 flex flex-col gap-6 overflow-y-auto custom-scrollbar">

                <div>
                    <div className="flex items-center gap-2 mb-3 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        <Layers className="w-4 h-4" />
                        Visible Layers
                    </div>
                    <div className="space-y-2">
                        {parameters.filter(p => p.type !== 'date' && p.type !== 'depth').map((param) => (
                            <label
                                key={param.key}
                                className="flex items-center justify-between p-2.5 rounded-xl hover:bg-gray-50 cursor-pointer transition-all duration-200 border border-transparent hover:border-gray-100 group"
                            >
                                <div className="flex items-center gap-3">
                                    <div
                                        className={`w-3 h-3 rounded-full shadow-sm transition-transform group-hover:scale-110 ring-2 ring-white`}
                                        style={{ backgroundColor: param.color || 'gray' }}
                                    ></div>
                                    <span className="text-gray-700 font-medium text-sm">{param.label}</span>
                                </div>
                                <div className="relative inline-flex items-center cursor-pointer">
                                    <input
                                        type="checkbox"
                                        className="sr-only peer"
                                        checked={activeFilters[param.key] || false}
                                        onChange={() => toggleFilter(param.key)}
                                    />
                                    <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#3C808B]"></div>
                                </div>
                            </label>
                        ))}
                        {parameters.filter(p => p.type !== 'date' && p.type !== 'depth').length === 0 && (
                            <p className="text-sm text-gray-400 italic p-2">No layers available</p>
                        )}
                    </div>
                </div>

                <hr className="border-gray-100" />

                <div>
                    <div className="flex items-center gap-2 mb-4 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        <Sliders className="w-4 h-4" />
                        Filter by Range
                    </div>

                    <div className="space-y-6">
                        {parameters.map((param) => {
                            const bounds = parameterBounds[param.key];
                            const currentFilter = valueFilters[param.key];

                            if (!bounds || !currentFilter) return null;

                            const isDate = param.type === 'date';
                            const minVal = currentFilter.min;
                            const maxVal = currentFilter.max;
                            const absMin = bounds.min;
                            const absMax = bounds.max;

                            return (
                                <div key={param.key} className="bg-gray-50/80 rounded-xl p-4 border border-gray-100 hover:border-[#3C808B]/30 transition-colors">
                                    <div className="flex justify-between items-start mb-3 gap-2">
                                        <label className="text-sm font-semibold text-gray-700 flex items-center gap-2">
                                            {isDate ? <Calendar className="w-3.5 h-3.5 text-[#3C808B]" /> : <ArrowDownUp className="w-3.5 h-3.5 text-[#3C808B]" />}
                                            {param.label}
                                        </label>
                                        <span className="text-[10px] font-mono text-[#3C808B] bg-[#3C808B]/10 px-2 py-1 rounded-md whitespace-nowrap">
                                            {isDate
                                                ? `${formatDate(minVal)} - ${formatDate(maxVal)}`
                                                : `${formatNumber(minVal)} - ${formatNumber(maxVal)} ${param.unit || ''}`
                                            }
                                        </span>
                                    </div>

                                    <div className="flex gap-3 items-center">
                                        
                                        <div className="flex-1 group">
                                            <input
                                                type="range"
                                                min={absMin}
                                                max={absMax}
                                                step={isDate ? 86400000 : (absMax - absMin) / 100} 
                                                value={minVal}
                                                onChange={(e) => {
                                                    const val = Math.min(Number(e.target.value), maxVal);
                                                    handleRangeChange(param.key, 'min', val);
                                                }}
                                                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#3C808B] group-hover:bg-gray-300 transition-colors"
                                            />
                                        </div>

                                        <div className="flex-1 group">
                                            <input
                                                type="range"
                                                min={absMin}
                                                max={absMax}
                                                step={isDate ? 86400000 : (absMax - absMin) / 100}
                                                value={maxVal}
                                                onChange={(e) => {
                                                    const val = Math.max(Number(e.target.value), minVal);
                                                    handleRangeChange(param.key, 'max', val);
                                                }}
                                                className="w-full h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-[#3C808B] group-hover:bg-gray-300 transition-colors"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex justify-between text-[10px] text-gray-400 mt-1.5 font-medium">
                                        <span>{isDate ? formatDate(absMin) : formatNumber(absMin)}</span>
                                        <span>{isDate ? formatDate(absMax) : formatNumber(absMax)}</span>
                                    </div>
                                </div>
                            );
                        })}
                        {Object.keys(parameterBounds).length === 0 && (
                            <p className="text-sm text-gray-400 italic">No range filters available</p>
                        )}
                    </div>
                </div>

                <hr className="border-gray-100" />

                <div>
                    <div className="flex items-center gap-2 mb-3 text-xs font-bold text-gray-500 uppercase tracking-wider">
                        <MapPin className="w-4 h-4" />
                        Jump to Location
                    </div>
                    <form onSubmit={handleGoToLocation} className="space-y-3">
                        <div className="grid grid-cols-2 gap-3">
                            <input
                                type="number"
                                step="any"
                                placeholder="Lat"
                                value={lat}
                                onChange={(e) => setLat(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#3C808B]/20 focus:border-[#3C808B] transition-all placeholder-gray-400"
                            />
                            <input
                                type="number"
                                step="any"
                                placeholder="Lon"
                                value={lon}
                                onChange={(e) => setLon(e.target.value)}
                                className="w-full px-3 py-2 bg-gray-50 border border-gray-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-[#3C808B]/20 focus:border-[#3C808B] transition-all placeholder-gray-400"
                            />
                        </div>
                        <div className="flex gap-2">
                            <button
                                type="submit"
                                className="flex-1 bg-[#3C808B] text-white py-2 rounded-lg text-sm font-medium hover:bg-[#2a5f68] transition-all shadow-sm hover:shadow-md"
                            >
                                Go
                            </button>
                            <button
                                type="button"
                                onClick={handleResetMap}
                                className="px-4 py-2 bg-gray-100 text-gray-600 rounded-lg text-sm font-medium hover:bg-gray-200 transition-colors"
                            >
                                Reset
                            </button>
                        </div>
                    </form>
                </div>
            </div>

            <style jsx>{`
                .custom-scrollbar::-webkit-scrollbar {
                    width: 6px;
                }
                .custom-scrollbar::-webkit-scrollbar-track {
                    background: transparent;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb {
                    background-color: #cbd5e1;
                    border-radius: 20px;
                }
                .custom-scrollbar::-webkit-scrollbar-thumb:hover {
                    background-color: #94a3b8;
                }
            `}</style>
        </div>
    );
}