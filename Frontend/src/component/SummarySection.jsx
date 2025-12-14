import React, { useState } from 'react';


import { FileText, ChevronDown, ChevronUp, AlertTriangle, RefreshCw } from 'lucide-react';

const SummarySection = ({ points, stats, timestamp, onRefresh }) => {
    const [isExpanded, setIsExpanded] = useState(true)
    const [isModalOpen, setIsModalOpen] = useState(false);

    if (!points || points.length === 0) {
        return null;
    }

    let allKeys = Array.from(new Set(points.flatMap(Object.keys)));

    const hasJuld = allKeys.includes('juld');
    if (hasJuld) {
        allKeys = allKeys.filter(k => k !== 'juld');
        allKeys.unshift('Time');
        allKeys.unshift('Date');
    }

    const renderCell = (key, row) => {
        if (key === 'Date' && hasJuld) {
            if (!row['juld']) return '-';
            const d = new Date(row['juld']);
            const day = String(d.getDate()).padStart(2, '0');
            const month = String(d.getMonth() + 1).padStart(2, '0');
            const year = d.getFullYear();
            return `${day}/${month}/${year}`;
        }
        if (key === 'Time' && hasJuld) {
            return row['juld'] ? new Date(row['juld']).toLocaleTimeString() : '-';
        }

        const val = row[key];
        return val !== undefined
            ? (typeof val === 'number' ? val.toFixed(2) : val)
            : '-';
    };

    return (
        <>
            
            {stats && (
                <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded-r-lg flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <AlertTriangle className="w-5 h-5 text-yellow-600" />
                        <div>
                            <p className="text-sm font-medium text-yellow-800">
                                Viewing Snapshot from {new Date(timestamp).toLocaleDateString()}
                            </p>
                            <p className="text-xs text-yellow-600">
                                Data may be outdated compared to live database.
                            </p>
                        </div>
                    </div>
                    <button
                        onClick={onRefresh}
                        className="flex items-center gap-2 px-3 py-1.5 bg-yellow-100 hover:bg-yellow-200 text-yellow-800 text-xs font-medium rounded-lg transition-colors"
                    >
                        <RefreshCw className="w-3 h-3" />
                        Refresh Live
                    </button>
                </div>
            )}

            
            {stats && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Mean Value</p>
                        <p className="text-2xl font-bold text-gray-800 mt-1">{stats.mean?.toFixed(2) || '-'}</p>
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Max Value</p>
                        <p className="text-2xl font-bold text-[#3C808B] mt-1">{stats.max?.toFixed(2) || '-'}</p>
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Min Value</p>
                        <p className="text-2xl font-bold text-gray-800 mt-1">{stats.min?.toFixed(2) || '-'}</p>
                    </div>
                    <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-200">
                        <p className="text-xs text-gray-500 uppercase tracking-wider font-semibold">Total Points</p>
                        <p className="text-2xl font-bold text-gray-800 mt-1">{stats.count || '-'}</p>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
                
                <div
                    className="bg-gradient-to-r from-[#3C808B]/10 to-transparent p-6 flex items-center justify-between cursor-pointer"
                    onClick={() => setIsExpanded(!isExpanded)}
                >
                    <div className="flex items-center gap-3">
                        <div className="bg-gradient-to-br from-[#3C808B] to-[#2a5f68] p-2 rounded-lg shadow-md">
                            <FileText className="w-6 h-6 text-white" />
                        </div>
                        <h2 className="text-2xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                            Raw Data Analysis
                        </h2>
                    </div>
                    {isExpanded ? <ChevronUp className="text-gray-500" /> : <ChevronDown className="text-gray-500" />}
                </div>

                {isExpanded && (
                    <div className="p-6">
                        
                        <div className="mb-6 overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-gray-50 border-b border-gray-200">
                                        {allKeys.map((key) => (
                                            <th key={key} className="p-4 text-sm font-semibold text-gray-600 uppercase tracking-wider">
                                                {key.replace(/_/g, ' ')}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100">
                                    {points.slice(0, 5).map((row, index) => (
                                        <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                                            {allKeys.map((key) => (
                                                <td key={key} className="p-4 text-sm text-gray-700">
                                                    {renderCell(key, row)}
                                                </td>
                                            ))}
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                            {points.length > 5 && (
                                <div className="p-3 flex justify-center items-center bg-gray-50 border-t border-gray-200">
                                    <button
                                        onClick={() => setIsModalOpen(true)}
                                        className="text-sm font-medium text-[#3C808B] hover:text-[#2a5f68] hover:underline transition-colors"
                                    >
                                        View Full Data ({points.length} rows)
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
            </div>

            {isModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200"
                    onClick={() => setIsModalOpen(false)}
                >
                    <div
                        className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl max-h-[80vh] flex flex-col overflow-hidden animate-in zoom-in-95 duration-200"
                        onClick={(e) => e.stopPropagation()}
                    >
                        
                        <div className="p-6 border-b border-gray-200 flex justify-between items-center bg-gradient-to-r from-[#3C808B]/10 to-transparent">
                            <div className="flex items-center gap-3">
                                <div className="bg-gradient-to-br from-[#3C808B] to-[#2a5f68] p-2 rounded-lg shadow-md">
                                    <FileText className="w-5 h-5 text-white" />
                                </div>
                                <h3 className="text-xl font-bold text-gray-800">Full Data Analysis</h3>
                            </div>
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500 hover:text-gray-700"
                            >
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>

                        <div className="flex-1 overflow-auto p-6">
                            <div className="overflow-x-auto rounded-xl border border-gray-200 shadow-sm">
                                <table className="w-full text-left border-collapse">
                                    <thead className="sticky top-0 z-10">
                                        <tr className="bg-gray-50 border-b border-gray-200 shadow-sm">
                                            {allKeys.map((key) => (
                                                <th key={key} className="p-4 text-sm font-semibold text-gray-600 uppercase tracking-wider bg-gray-50">
                                                    {key.replace(/_/g, ' ')}
                                                </th>
                                            ))}
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-gray-100">
                                        {points.map((row, index) => (
                                            <tr key={index} className="hover:bg-gray-50/50 transition-colors">
                                                {allKeys.map((key) => (
                                                    <td key={key} className="p-4 text-sm text-gray-700">
                                                        {renderCell(key, row)}
                                                    </td>
                                                ))}
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="p-4 border-t border-gray-200 bg-gray-50 flex justify-end">
                            <button
                                onClick={() => setIsModalOpen(false)}
                                className="px-4 py-2 bg-white border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 font-medium transition-colors shadow-sm"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </>
    );
};

export default SummarySection;
