import React from 'react';
import { X, Circle } from 'lucide-react';
import { AreaChart, Area, ResponsiveContainer } from 'recharts';

const ComparisonCard = ({ dataset, onRemove }) => {
    const chartData = [
        { depth: 0, temp: 28 },
        { depth: 500, temp: 20 },
        { depth: 1000, temp: 15 },
        { depth: 1500, temp: 10 },
        { depth: 2000, temp: 5 }
    ];

    const statusColors = {
        'In review': { dot: 'text-orange-500', bg: 'bg-orange-50', text: 'text-orange-700' },
        'Active': { dot: 'text-green-500', bg: 'bg-green-50', text: 'text-green-700' }
    };

    const status = dataset.status || 'Active';
    const colors = statusColors[status] || statusColors['Active'];

    return (
        <div className="bg-white border border-gray-200 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden">
           
            <div className="p-6 border-b border-gray-100">
                <div className="flex justify-between items-start mb-3">
                    <div className="flex-1">
                        <h3 className="text-lg font-bold text-[#013D47] mb-1">
                            {dataset.title || 'Untitled Dataset'}
                        </h3>
                        <p className="text-sm text-gray-600">
                            {dataset.region || 'Unknown Region'} • {dataset.depthRange || '0-2000 m'}
                        </p>
                    </div>
                    <button
                        onClick={() => onRemove(dataset.id)}
                        className="p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
                        title="Remove from comparison"
                    >
                        <X className="w-5 h-5 text-gray-400 hover:text-red-500" />
                    </button>
                </div>

                <div className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full ${colors.bg}`}>
                    <Circle className={`w-2 h-2 fill-current ${colors.dot}`} />
                    <span className={`text-xs font-medium ${colors.text}`}>
                        {status} • updated {dataset.updatedDate || '2025-11-20'}
                    </span>
                </div>
            </div>

            <div className="p-6 grid grid-cols-2 gap-4">
                <div className="bg-[#DAE6EF]/30 rounded-xl p-4">
                    <p className="text-xs text-gray-600 mb-1">Stations</p>
                    <p className="text-2xl font-bold text-[#013D47]">{dataset.stations || 142}</p>
                </div>
                <div className="bg-[#DAE6EF]/30 rounded-xl p-4">
                    <p className="text-xs text-gray-600 mb-1">Profiles</p>
                    <p className="text-2xl font-bold text-[#013D47]">{dataset.profiles || 1284}</p>
                </div>
                <div className="bg-[#DAE6EF]/30 rounded-xl p-4">
                    <p className="text-xs text-gray-600 mb-1">Avg Temp</p>
                    <p className="text-2xl font-bold text-[#013D47]">{dataset.avgTemp || '24.5'}°C</p>
                </div>
                <div className="bg-[#DAE6EF]/30 rounded-xl p-4">
                    <p className="text-xs text-gray-600 mb-1">Suspicious</p>
                    <p className="text-2xl font-bold text-[#013D47]">{dataset.suspicious || 12}</p>
                </div>
            </div>

            <div className="px-6 pb-4">
                <div className="flex flex-wrap gap-2">
                    {(dataset.parameters || ['Temperature', 'Salinity', 'Chlorophyll']).map((param, idx) => (
                        <span
                            key={idx}
                            className="px-3 py-1 bg-[#6DB3C3]/20 text-[#013D47] text-xs font-medium rounded-full"
                        >
                            {param}
                        </span>
                    ))}
                </div>
            </div>

            <div className="px-6 pb-6">
                <div className="bg-gradient-to-b from-[#DAE6EF]/20 to-transparent rounded-xl p-4">
                    <p className="text-xs text-gray-600 mb-2">Depth Profile Preview</p>
                    <ResponsiveContainer width="100%" height={80}>
                        <AreaChart data={chartData}>
                            <defs>
                                <linearGradient id="tempGradient" x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="5%" stopColor="#046371" stopOpacity={0.3} />
                                    <stop offset="95%" stopColor="#046371" stopOpacity={0} />
                                </linearGradient>
                            </defs>
                            <Area
                                type="monotone"
                                dataKey="temp"
                                stroke="#046371"
                                strokeWidth={2}
                                fillOpacity={1}
                                fill="url(#tempGradient)"
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

export default ComparisonCard;
