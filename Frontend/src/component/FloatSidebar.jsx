import React, { useState, useEffect } from 'react';
import { Search, MapPin, Activity, Calendar, Clock, ArrowRight, Crosshair, Copy, Check, Info, Loader2 } from 'lucide-react';
import OceanLogo from '../Assets/Oceanlogo2.svg';

const FloatSidebar = ({
    state = 'global', 
    stats,
    selectedFloat,
    onSearch,
    onBackToGlobal,
    onAnalyze,
    onRadarSearch, 
    onClearNearestFloats, 
    onNearestFloatsFilterChange, 
    floats = [],
    activeFilter = 'all', 
    onFilterChange, 
    showTrajectory = true,
    onToggleTrajectory,
    isLoading = false, 
    isFindingNearest = false, 
    nearestFloats = [] 
}) => {
    const [searchId, setSearchId] = useState('');
    const [copied, setCopied] = useState(false);
    const [nearestFloatsFilter, setNearestFloatsFilter] = useState('all'); 

    const [radarParams, setRadarParams] = useState({
        lat: '',
        lon: '',
        radius: '100' 
    });

    const handleSearchSubmit = (e) => {
        e.preventDefault();
        if (searchId.trim()) {
            onSearch(searchId);
        }
    };

    const handleRadarSubmit = (e) => {
        e.preventDefault();
        if (radarParams.lat && radarParams.lon) {
            onRadarSearch({
                lat: parseFloat(radarParams.lat),
                lon: parseFloat(radarParams.lon)
            }, parseFloat(radarParams.radius));
        }
    };

    useEffect(() => {
        if (onNearestFloatsFilterChange) {
            const filterToUse = nearestFloats.length > 0 ? activeFilter : nearestFloatsFilter;
            onNearestFloatsFilterChange(filterToUse);
        }
    }, [nearestFloatsFilter, onNearestFloatsFilterChange, activeFilter, nearestFloats.length]);

    const getFilteredStats = () => {
        const dataSource = nearestFloats.length > 0 ? nearestFloats : { active: stats?.active || 0, inactive: stats?.inactive || 0 };

        if (nearestFloats.length > 0) {
            const activeCount = nearestFloats.filter(f => f.status?.toLowerCase() === 'active').length;
            const inactiveCount = nearestFloats.length - activeCount;

            if (activeFilter === 'active') return { shown: activeCount, total: nearestFloats.length };
            if (activeFilter === 'inactive') return { shown: inactiveCount, total: nearestFloats.length };
            return { shown: nearestFloats.length, total: nearestFloats.length };
        } else {
            if (activeFilter === 'active') return { shown: stats?.active || 0, total: (stats?.active || 0) + (stats?.inactive || 0) };
            if (activeFilter === 'inactive') return { shown: stats?.inactive || 0, total: (stats?.active || 0) + (stats?.inactive || 0) };
            return { shown: (stats?.active || 0) + (stats?.inactive || 0), total: (stats?.active || 0) + (stats?.inactive || 0) };
        }
    };

    const filterStats = getFilteredStats();

    const formatSensorName = (sensorKey) => {
        if (!sensorKey) return '';
        const key = sensorKey.toUpperCase();

        if (key.includes('CPU') || key.includes('VOLTAGE') || key.includes('DEBUG')) return null;

        if (key.includes('FLUORESCENCE_CHLA')) return 'CHLA';
        if (key.includes('BETA_BACKSCATTERING700')) return 'BBP700';
        if (key.includes('OPTODE_DOXY')) return 'DOXY';

        return key.replace(/_/g, ' ');
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const getFreshnessColor = (dateString) => {
        if (!dateString) return 'bg-gray-400';
        const date = new Date(dateString);
        const now = new Date();
        const diffHours = (now - date) / (1000 * 60 * 60);

        if (diffHours < 24) return 'bg-green-500 animate-pulse';
        if (diffHours < 24 * 7) return 'bg-yellow-500';
        return 'bg-red-500';
    };

    const COUNTRY_TO_ISO = {
        'INDIA': 'in',
        'USA': 'us',
        'UNITED STATES': 'us',
        'AUSTRALIA': 'au',
        'CHINA': 'cn',
        'FRANCE': 'fr',
        'GERMANY': 'de',
        'JAPAN': 'jp',
        'UK': 'gb',
        'UNITED KINGDOM': 'gb',
        'CANADA': 'ca',
        'KOREA': 'kr',
        'SOUTH KOREA': 'kr',
        'ITALY': 'it',
        'NETHERLANDS': 'nl',
        'NORWAY': 'no',
        'NEW ZEALAND': 'nz',
        'SPAIN': 'es',
        'BRAZIL': 'br',
        'ARGENTINA': 'ar',
        'SOUTH AFRICA': 'za',
        'IRELAND': 'ie',
        'POLAND': 'pl',
        'GREECE': 'gr',
        'TURKEY': 'tr',
        'RUSSIA': 'ru',
        'MEXICO': 'mx',
        'INDONESIA': 'id',
        'SAUDI ARABIA': 'sa',
        'SWEDEN': 'se',
        'SWITZERLAND': 'ch',
        'THAILAND': 'th',
        'VIETNAM': 'vn',
        'MALAYSIA': 'my',
        'PHILIPPINES': 'ph',
        'SINGAPORE': 'sg',
        'EGYPT': 'eg',
        'ISRAEL': 'il',
        'FINLAND': 'fi',
        'DENMARK': 'dk',
        'BELGIUM': 'be',
        'AUSTRIA': 'at',
        'PORTUGAL': 'pt',
        'CHILE': 'cl',
        'COLOMBIA': 'co',
        'PERU': 'pe',
        'ECUADOR': 'ec',
        'VENEZUELA': 've',
        'PAKISTAN': 'pk',
        'BANGLADESH': 'bd',
        'SRI LANKA': 'lk',
        'MYANMAR': 'mm',
        'KENYA': 'ke',
        'NIGERIA': 'ng',
        'GHANA': 'gh',
        'MOROCCO': 'ma',
        'ALGERIA': 'dz',
        'TUNISIA': 'tn',
        'UNKNOWN': 'un'
    };

    const getFlagUrl = (countryName) => {
        if (!countryName) return null;
        const code = COUNTRY_TO_ISO[countryName.toUpperCase()];
        return code ? `https://flagcdn.com/w40/${code}.png` : null;
    };

    return (
        <div className="absolute top-4 right-4 bottom-4 w-80 bg-white border border-[#DAE6EF] rounded-2xl shadow-2xl overflow-hidden flex flex-col z-10 font-sans">
            <style>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;
                    scrollbar-width: none;
                }
            `}</style>

            {state === 'global' ? (
                <>
                    
                    <div className="bg-white border-b border-[#DAE6EF] p-4 flex items-center gap-3">
                        <div className="w-10 h-10 bg-[#DAE6EF]/30 rounded-full flex items-center justify-center">
                            <img src={OceanLogo} alt="Ocean IQ" className="w-8 h-8" />
                        </div>
                        <div className="flex flex-col">
                            <span className="text-sm sm:text-xl md:text-2xl font-bold tracking-tight">
                                <span className="text-[#013D47]">CEAN</span>
                                <span className="text-cyan-600 drop-shadow-[0_0_10px_rgba(34,211,238,0.5)] ml-1">IQ</span>
                            </span>                            <p className="text-[#046371] text-[10px] font-bold uppercase tracking-wide leading-none mt-1">Monitor Your Floats</p>
                        </div>
                    </div>

                    
                    <div className="flex-1 overflow-y-auto p-5 space-y-6 scrollbar-hide">

                        
                        <div className="space-y-3">
                            <div className="text-xs text-[#046371] font-bold uppercase tracking-wider">Filter Floats</div>
                            <div className="relative bg-[#DAE6EF] rounded-full p-1 flex h-10 shadow-inner">
                                
                                <div
                                    className={`absolute top-1 bottom-1 w-[calc(33.33%-4px)] bg-white rounded-full shadow-sm transition-all duration-300 ease-in-out ${activeFilter === 'all' ? 'left-1' :
                                        activeFilter === 'active' ? 'left-[calc(33.33%+2px)]' :
                                            'left-[calc(66.66%+2px)]'
                                        }`}
                                />

                                <button
                                    onClick={() => onFilterChange && onFilterChange('all')}
                                    className={`flex-1 relative z-10 text-xs font-bold transition-colors duration-300 ${activeFilter === 'all' ? 'text-[#013D47]' : 'text-[#046371]/70 hover:text-[#046371]'
                                        }`}
                                >
                                    All
                                </button>
                                <button
                                    onClick={() => onFilterChange && onFilterChange('active')}
                                    className={`flex-1 relative z-10 text-xs font-bold transition-colors duration-300 ${activeFilter === 'active' ? 'text-[#013D47]' : 'text-[#046371]/70 hover:text-[#046371]'
                                        }`}
                                >
                                    Active
                                </button>
                                <button
                                    onClick={() => onFilterChange && onFilterChange('inactive')}
                                    className={`flex-1 relative z-10 text-xs font-bold transition-colors duration-300 ${activeFilter === 'inactive' ? 'text-[#013D47]' : 'text-[#046371]/70 hover:text-[#046371]'
                                        }`}
                                >
                                    Inactive
                                </button>
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="text-xs text-[#046371] font-bold uppercase tracking-wider">Search Float</div>
                            <form onSubmit={handleSearchSubmit} className="flex flex-col gap-2">
                                <div className="relative group">
                                    <input
                                        type="text"
                                        placeholder="Enter Float ID..."
                                        value={searchId}
                                        onChange={(e) => setSearchId(e.target.value)}
                                        className="w-full bg-[#DAE6EF]/30 border border-[#DAE6EF] rounded-lg py-2.5 pl-10 pr-4 text-sm text-[#013D47] placeholder-[#046371]/50 focus:outline-none focus:border-[#6DB3C3] focus:bg-white focus:ring-2 focus:ring-[#6DB3C3]/20 transition-all"
                                    />
                                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-[#046371] group-focus-within:text-[#6DB3C3] transition-colors" />
                                </div>
                                <button
                                    type="submit"
                                    disabled={isLoading}
                                    className={`w-full py-2.5 bg-[#046371] hover:bg-[#013D47] text-white font-bold rounded-lg shadow-lg shadow-[#6DB3C3]/20 transition-all flex items-center justify-center gap-2 ${isLoading ? 'opacity-75 cursor-not-allowed' : ''}`}
                                >
                                    {isLoading ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            Searching...
                                        </>
                                    ) : (
                                        <>
                                            <Search className="w-4 h-4" />
                                            Search
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>

                        <div className="bg-gradient-to-br from-[#DAE6EF]/40 to-white rounded-xl p-4 space-y-3 border border-[#DAE6EF]/50">
                            {nearestFloats.length > 0 ? (
                                <>
                                    
                                    <div className="flex items-center justify-between mb-2">
                                        <div className="text-xs text-[#046371] font-bold uppercase tracking-wider">Search Results</div>
                                        <button
                                            onClick={onClearNearestFloats}
                                            className="text-[10px] text-white bg-[#046371] hover:bg-[#013D47] font-bold px-3 py-1 rounded transition-all"
                                        >
                                            Clear
                                        </button>
                                    </div>

                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-[10px] text-[#046371] font-bold uppercase tracking-wider">Showing</div>
                                            <div className="text-2xl font-bold text-[#013D47] mt-0.5">{filterStats.shown}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-[#046371] font-bold uppercase tracking-wider">Total Found</div>
                                            <div className="text-2xl font-bold text-[#013D47] mt-0.5">{filterStats.total}</div>
                                        </div>
                                    </div>
                                </>
                            ) : (
                                <>
                                    
                                    <div className="flex items-center justify-between">
                                        <div>
                                            <div className="text-[10px] text-[#046371] font-bold uppercase tracking-wider">Showing</div>
                                            <div className="text-2xl font-bold text-[#013D47] mt-0.5">{filterStats.shown}</div>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-[10px] text-[#046371] font-bold uppercase tracking-wider">Total Floats</div>
                                            <div className="text-2xl font-bold text-[#013D47] mt-0.5">{filterStats.total}</div>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>

                        
                        <div className="space-y-3 pt-4 border-t border-[#DAE6EF]">
                            <div className="text-xs text-[#046371] font-bold uppercase tracking-wider flex items-center gap-2">
                                <MapPin className="w-4 h-4 text-[#046371]" />
                                Find Nearest Floats
                            </div>
                            <form onSubmit={handleRadarSubmit} className="space-y-3 bg-[#DAE6EF]/20 p-4 rounded-xl border border-[#DAE6EF]">
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="text-[10px] text-[#046371] font-semibold mb-1 block">• Latitude</label>
                                        <input
                                            type="number"
                                            step="any"
                                            placeholder="5"
                                            value={radarParams.lat}
                                            onChange={(e) => setRadarParams({ ...radarParams, lat: e.target.value })}
                                            className="w-full bg-white border border-[#DAE6EF] rounded-lg py-2 px-3 text-sm text-[#013D47] focus:outline-none focus:border-[#6DB3C3] transition-all"
                                        />
                                    </div>
                                    <div>
                                        <label className="text-[10px] text-[#046371] font-semibold mb-1 block">• Longitude</label>
                                        <input
                                            type="number"
                                            step="any"
                                            placeholder="63"
                                            value={radarParams.lon}
                                            onChange={(e) => setRadarParams({ ...radarParams, lon: e.target.value })}
                                            className="w-full bg-white border border-[#DAE6EF] rounded-lg py-2 px-3 text-sm text-[#013D47] focus:outline-none focus:border-[#6DB3C3] transition-all"
                                        />
                                    </div>
                                </div>
                                <div>
                                    <label className="text-[10px] text-[#046371] font-semibold mb-1 block">• Radius (km)</label>
                                    <input
                                        type="number"
                                        placeholder="200"
                                        value={radarParams.radius}
                                        onChange={(e) => setRadarParams({ ...radarParams, radius: e.target.value })}
                                        className="w-full bg-white border border-[#DAE6EF] rounded-lg py-2 px-3 text-sm text-[#013D47] focus:outline-none focus:border-[#6DB3C3] transition-all"
                                    />
                                </div>
                                <button
                                    type="submit"
                                    disabled={isFindingNearest}
                                    className={`w-full py-2.5 bg-[#046371] hover:bg-[#013D47] text-white text-sm font-bold rounded-lg transition-all flex items-center justify-center gap-2 ${isFindingNearest ? 'opacity-75 cursor-not-allowed' : ''}`}
                                >
                                    {isFindingNearest ? (
                                        <>
                                            <Loader2 className="w-4 h-4 animate-spin" />
                                            SEARCHING...
                                        </>
                                    ) : (
                                        <>
                                            <Crosshair className="w-4 h-4" />
                                            SEARCH
                                        </>
                                    )}
                                </button>
                            </form>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    
                    <div className="p-6 border-b border-[#DAE6EF] bg-white">
                        <button
                            onClick={onBackToGlobal}
                            className="text-xs text-[#6DB3C3] hover:text-[#046371] mb-3 flex items-center gap-1 transition-colors font-bold uppercase tracking-wide"
                        >
                            ← Back to Fleet
                        </button>
                        <div className="flex items-center gap-2">
                            <h2 className="text-2xl font-bold text-[#013D47] tracking-tight">
                                Float #{selectedFloat?.float_id || selectedFloat?.id}
                            </h2>
                            <button
                                onClick={() => copyToClipboard(selectedFloat?.float_id || selectedFloat?.id)}
                                className="text-slate-400 hover:text-[#6DB3C3] transition-colors p-1 rounded-md hover:bg-[#DAE6EF]/30"
                                title="Copy ID"
                            >
                                {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                            </button>
                        </div>
                        {selectedFloat && (
                            <div className="flex items-center gap-2 mt-3">
                                <span className={`px-2.5 py-1 rounded-md text-[10px] font-bold uppercase tracking-wider ${selectedFloat.status?.toLowerCase() === 'active'
                                    ? 'bg-teal-50 text-teal-600 border border-teal-100'
                                    : 'bg-red-50 text-red-600 border border-red-100'
                                    }`}>
                                    {selectedFloat.status}
                                </span>
                                <span className="flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#DAE6EF]/50 border border-[#DAE6EF] text-[10px] text-[#046371] font-bold uppercase tracking-wider">
                                    {getFlagUrl(selectedFloat.origin_country || selectedFloat.country) ? (
                                        <img
                                            src={getFlagUrl(selectedFloat.origin_country || selectedFloat.country)}
                                            alt={selectedFloat.origin_country || selectedFloat.country}
                                            className="w-4 h-3 object-cover rounded-[1px]"
                                        />
                                    ) : (
                                        <span>🏳️</span>
                                    )}
                                    {selectedFloat.origin_country || selectedFloat.country}
                                </span>
                            </div>
                        )}
                    </div>

                    <div className="flex-1 overflow-y-auto p-5 space-y-5 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:'none'] [scrollbar-width:'none'] bg-white">
                        {isLoading ? (
                            <div className="flex flex-col items-center justify-center h-full space-y-3">
                                <Loader2 className="w-8 h-8 text-[#6DB3C3] animate-spin" />
                                <p className="text-xs text-[#046371] font-bold uppercase tracking-wider">Loading Float Data...</p>
                            </div>
                        ) : selectedFloat && (
                            <>
                                
                                <div className="flex items-center justify-between bg-[#DAE6EF]/20 p-3 rounded-lg border border-[#DAE6EF]">
                                    <span className="text-xs text-[#046371] font-bold uppercase tracking-wider">Show Path History</span>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input
                                            type="checkbox"
                                            className="sr-only peer"
                                            checked={showTrajectory}
                                            onChange={(e) => onToggleTrajectory && onToggleTrajectory(e.target.checked)}
                                        />
                                        <div className="w-9 h-5 bg-gray-200 peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#046371]  rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-4 after:w-4 after:transition-all peer-checked:bg-[#046371]"></div>
                                    </label>
                                </div>

                                
                                <div className="grid grid-cols-2 gap-3">
                                    <div className="bg-[#DAE6EF]/20 p-3 rounded-lg border border-[#DAE6EF]">
                                        <div className="text-[10px] text-[#046371]/70 uppercase font-bold mb-1">Deployment</div>
                                        <div className="text-sm text-[#013D47] font-semibold truncate">
                                            {selectedFloat.deployment_date ? new Date(selectedFloat.deployment_date).toLocaleDateString('en-GB') : 'N/A'}
                                        </div>
                                    </div>
                                    <div className="bg-[#DAE6EF]/20 p-3 rounded-lg border border-[#DAE6EF] relative">
                                        <div className="flex items-center justify-between mb-1">
                                            <div className="text-[10px] text-[#046371]/70 uppercase font-bold">Last Update</div>
                                            <div className={`w-2 h-2 rounded-full ${getFreshnessColor(selectedFloat.last_update || selectedFloat.previous_locations?.[0]?.date)}`} />
                                        </div>
                                        <div className="text-sm text-[#013D47] font-semibold truncate">
                                            {selectedFloat.previous_locations?.[0]?.date
                                                ? new Date(selectedFloat.previous_locations[0].date).toLocaleDateString('en-GB')
                                                : (selectedFloat.last_update ? new Date(selectedFloat.last_update).toLocaleDateString('en-GB') : 'N/A')}
                                        </div>
                                        <div className="text-[10px] text-[#046371] mt-1 font-medium">
                                            Next: {(() => {
                                                const dateStr = selectedFloat.previous_locations?.[0]?.date || selectedFloat.last_update;
                                                if (!dateStr) return 'N/A';
                                                const date = new Date(dateStr);
                                                date.setDate(date.getDate() + 10);
                                                return `~${date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}`;
                                            })()}
                                        </div>
                                    </div>
                                    <div className="bg-[#DAE6EF]/20 p-3 rounded-lg border border-[#DAE6EF]">
                                        <div className="text-[10px] text-[#046371]/70 uppercase font-bold mb-1">Next Maintenance</div>
                                        <div className="text-sm text-[#013D47] font-semibold">
                                            {selectedFloat.next_maintenance_due ? new Date(selectedFloat.next_maintenance_due).toLocaleDateString('en-GB') : 'N/A'}
                                        </div>
                                    </div>
                                    <div className="bg-[#DAE6EF]/20 p-3 rounded-lg border border-[#DAE6EF]">
                                        <div className="text-[10px] text-[#046371]/70 uppercase font-bold mb-1">Argo Type</div>
                                        <div className="text-sm text-[#013D47] font-semibold uppercase">
                                            {selectedFloat.argo_type ? selectedFloat.argo_type.replace('_', ' ') : 'Standard'}
                                        </div>
                                    </div>
                                    <div className="bg-[#DAE6EF]/20 p-3 rounded-lg border border-[#DAE6EF]">
                                        <div className="text-[10px] text-[#046371]/70 uppercase font-bold mb-1">Cycles</div>
                                        <div className="text-sm text-[#013D47] font-semibold">
                                            {selectedFloat.cycle_history?.last_cycle || selectedFloat.last_cycle || 'N/A'}
                                        </div>
                                    </div>
                                    <div className="bg-[#DAE6EF]/20 p-3 rounded-lg border border-[#DAE6EF]">
                                        <div className="text-[10px] text-[#046371]/70 uppercase font-bold mb-1">DAC Provider</div>
                                        <div className="text-sm text-[#013D47] font-semibold">
                                            {selectedFloat.dac_id || 'Unknown'}
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-[#DAE6EF]/20 p-4 rounded-xl border border-[#DAE6EF]">
                                    <div className="text-xs text-[#046371] font-bold uppercase tracking-wider mb-3 flex items-center gap-2">
                                        <Activity className="w-3 h-3" /> Available Sensors
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedFloat.available_parameters?.map(param => {
                                            const formatted = formatSensorName(param);
                                            return formatted ? (
                                                <span key={param} className="px-2 py-1 bg-white border border-[#DAE6EF] rounded text-[10px] text-[#046371] font-bold shadow-sm">
                                                    {formatted}
                                                </span>
                                            ) : null;
                                        }) || <span className="text-xs text-gray-400">No sensor data available</span>}
                                    </div>
                                </div>

                                <div className="pt-2 mt-auto">
                                    <button
                                        onClick={() => onAnalyze(selectedFloat)}
                                        className="w-full py-3.5 bg-[#046371] hover:bg-[#] text-white font-bold rounded-xl shadow-lg shadow-[#6DB3C3]/20 transition-all transform hover:-translate-y-0.5 flex items-center justify-center gap-2 group"
                                    >
                                        Analyze Data
                                        <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </>
            )}
        </div>
    );
};

export default FloatSidebar;

