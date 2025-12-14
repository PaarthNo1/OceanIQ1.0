import React, { useState, useRef } from 'react';
import { FileText, Sparkles, ChevronDown, ChevronUp, Copy, Check } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import axiosClient from '../utils/axios';
import axios from 'axios';

const ComparisonRawData = ({ diffData, datasets, activeParam }) => {
    const [isExpanded, setIsExpanded] = useState(true); 
    const [isFullView, setIsFullView] = useState(false); 
    const [summary, setSummary] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [copied, setCopied] = useState(false);
    const cancelTokenRef = useRef(null);

    const rawDataPreview = {
        datasets: datasets.map(d => ({ name: d.name, count: d.rows.length })),
        parameter: activeParam?.label,
        statistics: diffData.map(row => ({
            metric: row.metric,
            values: row.values,
            difference: row.delta,
            significance: row.pValue
        }))
    };

    const rowsToDisplay = isFullView
        ? datasets.flatMap(ds => ds.rows.map(row => ({ ...row, datasetName: ds.name, datasetColor: ds.color, paramValue: row[activeParam?.key] })))
        : datasets.flatMap(ds => ds.rows.slice(0, 5).map(row => ({ ...row, datasetName: ds.name, datasetColor: ds.color, paramValue: row[activeParam?.key] }))); // Show 5 per dataset = 10 total if 2 datasets

    const hasDepth = datasets.some(ds => ds.rows.some(row => row.depth !== undefined || row.depth_m !== undefined || row.pressure !== undefined));

    const handleCopyData = () => {
        navigator.clipboard.writeText(JSON.stringify(rawDataPreview, null, 2));
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    };

    const handleGenerateSummary = async () => {
        if (loading) return;
        setLoading(true);
        setError(null);
        setSummary('');

        try {
            let accumulatedText = '';
            let buffer = '';

            const CancelToken = axios.CancelToken;
            const source = CancelToken.source();
            cancelTokenRef.current = source;

            await axiosClient.post('/news/comparison-summary',
                { data: rawDataPreview },
                {
                    responseType: 'text',
                    cancelToken: source.token,
                    onDownloadProgress: (progressEvent) => {
                        const rawText = progressEvent.event.target.responseText || '';
                        const newChunk = rawText.substring(buffer.length);
                        buffer = rawText;

                        if (newChunk) {
                            const lines = newChunk.split('\n');
                            for (const line of lines) {
                                if (line.startsWith('data: ')) {
                                    const jsonStr = line.substring(6).trim();
                                    try {
                                        const parsedData = JSON.parse(jsonStr);
                                        if (parsedData.text) {
                                            accumulatedText += parsedData.text;
                                            setSummary(accumulatedText);
                                        }
                                        if (parsedData.done) {
                                            setLoading(false);
                                        }
                                    } catch (e) {
                                    }
                                }
                            }
                        }
                    }
                }
            );
            setLoading(false);
        } catch (err) {
            console.error("Error generating summary:", err);
            setError("Failed to generate summary. Please try again.");
            setLoading(false);
        }
    };

    return (
        <section className="p-6 border-t border-[#E2EEF2] bg-slate-50">
            <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                    <div className="p-2 bg-[#0078A6] rounded-lg">
                        <FileText className="w-5 h-5 text-white" />
                    </div>
                    <h2 className="text-lg font-bold text-[#00324D]">Raw Data Analysis</h2>
                </div>
                <button
                    onClick={() => setIsExpanded(!isExpanded)}
                    className="text-sm text-[#0078A6] hover:underline flex items-center gap-1"
                >
                    {isExpanded ? 'Hide Raw Data' : 'Show Raw Data'}
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                </button>
            </div>

            {isExpanded && (
                <div className={`mb-6 bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden transition-all duration-500 ease-in-out ${isFullView ? 'max-h-[600px]' : 'max-h-auto'}`}>
                    <div className={`overflow-x-auto ${isFullView ? 'max-h-[550px] overflow-y-auto' : ''}`}>
                        <table className="w-full text-sm text-left relative">
                            <thead className="bg-gray-50 text-xs uppercase text-gray-500 font-bold border-b border-gray-100 sticky top-0 z-10">
                                <tr>
                                    <th className="px-6 py-4 bg-gray-50">Dataset</th>
                                    <th className="px-6 py-4 bg-gray-50">Time</th>
                                    <th className="px-6 py-4 bg-gray-50">Lat / Lon</th>
                                    {hasDepth && <th className="px-6 py-4 bg-gray-50">Depth</th>}
                                    <th className="px-6 py-4 bg-gray-50">{activeParam?.label} ({activeParam?.unit})</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {rowsToDisplay.map((row, idx) => (
                                    <tr key={idx} className="hover:bg-gray-50/50 transition-colors">
                                        <td className="px-6 py-4 font-semibold" style={{ color: row.datasetColor }}>
                                            {row.datasetName}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-mono text-xs">
                                            {row.juld ? new Date(row.juld).toLocaleString() : 'N/A'}
                                        </td>
                                        <td className="px-6 py-4 text-gray-600 font-mono text-xs">
                                            {row.lat?.toFixed(2)}, {row.lon?.toFixed(2)}
                                        </td>
                                        {hasDepth && (
                                            <td className="px-6 py-4 text-gray-600 font-mono text-xs">
                                                {row.depth ?? row.depth_m ?? row.pressure ?? '0'} m
                                            </td>
                                        )}
                                        <td className="px-6 py-4 font-bold font-mono" style={{ color: row.datasetColor }}>
                                            {row.paramValue?.toFixed(2)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    <div className="bg-gray-50 px-6 py-3 border-t border-gray-100 text-center sticky bottom-0 z-20">
                        <button
                            onClick={() => setIsFullView(!isFullView)}
                            className="text-xs text-[#0078A6] font-medium hover:underline flex items-center justify-center gap-1 w-full"
                        >
                            {isFullView ? (
                                <>Show Less <ChevronUp className="w-3 h-3" /></>
                            ) : (
                                <>View Full Data ({datasets.reduce((acc, ds) => acc + ds.rows.length, 0)} rows) <ChevronDown className="w-3 h-3" /></>
                            )}
                        </button>
                    </div>
                </div>
            )}

            <div className="bg-white rounded-2xl border border-[#E2EEF2] shadow-sm overflow-hidden">
                <div className="p-4 border-b border-[#E2EEF2] flex items-center justify-between bg-gradient-to-r from-white to-blue-50/30">
                    <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-[#00324D]">AI Comparative Insight</h3>
                    </div>
                    {!summary && !loading && (
                        <button
                            onClick={handleGenerateSummary}
                            className="px-4 py-2 bg-[#0078A6] hover:bg-[#006089] text-white text-sm font-medium rounded-lg transition-colors flex items-center gap-2 shadow-sm"
                        >
                            Summarize with AI
                        </button>
                    )}
                </div>

                {(summary || loading || error) && (
                    <div className="p-6 bg-white min-h-[100px]">
                        {error ? (
                            <div className="text-red-500 text-sm flex items-center gap-2">
                                <span>⚠️</span> {error}
                            </div>
                        ) : (
                            <div className="prose prose-sm prose-blue max-w-none">
                                {summary ? (
                                    <ReactMarkdown
                                        components={{
                                            h1: ({ node, ...props }) => <h1 className="text-xl font-bold text-[#00324D] mb-3 mt-4" {...props} />,
                                            h2: ({ node, ...props }) => <h2 className="text-lg font-bold text-[#00324D] mb-2 mt-4" {...props} />,
                                            h3: ({ node, ...props }) => <h3 className="text-md font-bold text-[#00324D] mb-2 mt-3" {...props} />,
                                            p: ({ node, ...props }) => <p className="text-gray-600 leading-relaxed mb-3" {...props} />,
                                            ul: ({ node, ...props }) => <ul className="list-disc pl-5 mb-3 space-y-1 text-gray-600" {...props} />,
                                            li: ({ node, ...props }) => <li className="pl-1" {...props} />,
                                            strong: ({ node, ...props }) => <strong className="font-semibold text-[#005A80]" {...props} />,
                                        }}
                                    >
                                        {summary}
                                    </ReactMarkdown>
                                ) : (
                                    <div className="flex flex-col items-center justify-center py-8 text-center animate-pulse">
                                        <div className="w-8 h-8 border-2 border-purple-200 border-t-purple-600 rounded-full animate-spin mb-3"></div>
                                        <p className="text-gray-500 text-sm">Analyzing datasets and generating insights...</p>
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </section>
    );
};

export default ComparisonRawData;
