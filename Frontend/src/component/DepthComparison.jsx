import React, { useState, useMemo, useEffect } from 'react';
import Plot from 'react-plotly.js';

const DepthComparison = ({ points, parameters, activeFilters }) => {
    const [date1, setDate1] = useState('');
    const [date2, setDate2] = useState('');
    const [selectedParams, setSelectedParams] = useState([]);

    const { dates, availableParams, timeKey, depthKey } = useMemo(() => {
        if (!points || points.length === 0) return { dates: [], availableParams: [] };

        const sample = points[0];
        const tKey = Object.keys(sample).find(k => k.toLowerCase().includes('time') || k.toLowerCase().includes('date') || k.toLowerCase() === 'juld');
        const dKey = Object.keys(sample).find(k => k.toLowerCase().includes('depth'));

        if (!tKey || !dKey) return { dates: [], availableParams: [] };

        const uniqueDates = [...new Set(points.map(p => p[tKey]))].sort((a, b) => new Date(a) - new Date(b));

        const activeParams = parameters.filter(p => activeFilters[p.key]);

        return { dates: uniqueDates, availableParams: activeParams, timeKey: tKey, depthKey: dKey };
    }, [points, activeFilters, parameters]);

    useEffect(() => {
        if (dates.length > 0) {
            if (!date1) setDate1(dates[0]);
            if (!date2 && dates.length > 1) setDate2(dates[dates.length - 1]);
        }
        if (availableParams.length > 0 && selectedParams.length === 0) {
            setSelectedParams([availableParams[0].key]);
        }
    }, [dates, availableParams]);

    const toggleParam = (key) => {
        setSelectedParams(prev =>
            prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
        );
    };

    const chartsData = useMemo(() => {
        if (!date1 || !date2 || selectedParams.length === 0 || !timeKey || !depthKey) return [];

        const getDataForDate = (date, paramKey) => {
            return points
                .filter(p => p[timeKey] === date)
                .map(p => ({
                    y: Number(p[depthKey]),
                    x: Number(p[paramKey])
                }))
                .sort((a, b) => a.y - b.y); 
        };

        const binDataByDepth = (data, binSize = 5) => {
            if (!data || data.length < 50) return data; 

            const binned = [];
            const depths = data.map(d => d.y);
            const minDepth = Math.floor(Math.min(...depths));
            const maxDepth = Math.ceil(Math.max(...depths));

            for (let d = minDepth; d < maxDepth; d += binSize) {
                const binPoints = data.filter(p => p.y >= d && p.y < d + binSize);
                if (binPoints.length > 0) {
                    const avgVal = binPoints.reduce((sum, p) => sum + p.x, 0) / binPoints.length;
                    binned.push({ x: avgVal, y: d + binSize / 2 });
                }
            }
            return binned.sort((a, b) => a.y - b.y);
        };

        return selectedParams.map(paramKey => {
            const paramInfo = availableParams.find(p => p.key === paramKey);
            if (!paramInfo) return null;

            const rawData1 = getDataForDate(date1, paramKey);
            const rawData2 = getDataForDate(date2, paramKey);

            const data1 = binDataByDepth(rawData1);
            const data2 = binDataByDepth(rawData2);

            return {
                key: paramKey,
                paramInfo,
                traces: [
                    {
                        x: data1.map(d => d.x),
                        y: data1.map(d => d.y),
                        type: 'scatter',
                        mode: 'lines+markers',
                        name: `${new Date(date1).toLocaleDateString()} (Blue)`,
                        line: { color: '#3C808B', width: 3, shape: 'spline' }, 
                        marker: { size: 4 }, 
                        hovertemplate: `<b>Depth</b>: %{y:.1f}m<br><b>${paramInfo.label}</b>: %{x:.2f} ${paramInfo.unit || ''}<extra></extra>`
                    },
                    {
                        x: data2.map(d => d.x),
                        y: data2.map(d => d.y),
                        type: 'scatter',
                        mode: 'lines+markers',
                        name: `${new Date(date2).toLocaleDateString()} (Red)`,
                        line: { color: '#F87171', width: 3, shape: 'spline' },
                        marker: { size: 4 },
                        hovertemplate: `<b>Depth</b>: %{y:.1f}m<br><b>${paramInfo.label}</b>: %{x:.2f} ${paramInfo.unit || ''}<extra></extra>`
                    }
                ]
            };
        }).filter(Boolean);
    }, [points, date1, date2, selectedParams, timeKey, depthKey, availableParams]);

    if (!timeKey || !depthKey || availableParams.length === 0) {
        return <div className="text-center text-gray-500 p-8">Comparison requires Time and Depth data.</div>;
    }

    return (
        <div className="flex flex-col h-full w-full">
            
            <div className="flex flex-wrap gap-4 mb-4 p-2 bg-gray-50 rounded-lg border border-gray-200 items-end">
                <div className="flex flex-col">
                    <label className="text-xs font-semibold text-gray-500 mb-1">Profile 1 (Blue)</label>
                    <select
                        className="bg-white border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-[#3C808B] focus:border-[#3C808B] block p-2 w-40"
                        value={date1}
                        onChange={(e) => setDate1(e.target.value)}
                    >
                        {dates.map(d => (
                            <option key={d} value={d}>{new Date(d).toLocaleDateString()}</option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col">
                    <label className="text-xs font-semibold text-gray-500 mb-1">Profile 2 (Red)</label>
                    <select
                        className="bg-white border border-gray-300 text-gray-900 text-sm rounded-md focus:ring-[#3C808B] focus:border-[#3C808B] block p-2 w-40"
                        value={date2}
                        onChange={(e) => setDate2(e.target.value)}
                    >
                        {dates.map(d => (
                            <option key={d} value={d}>{new Date(d).toLocaleDateString()}</option>
                        ))}
                    </select>
                </div>
                <div className="flex flex-col flex-1">
                    <label className="text-xs font-semibold text-gray-500 mb-1">Parameters</label>
                    <div className="flex flex-wrap gap-2">
                        {availableParams.map(p => (
                            <button
                                key={p.key}
                                onClick={() => toggleParam(p.key)}
                                className={`px-3 py-2 text-xs font-medium rounded-md border transition-colors ${selectedParams.includes(p.key)
                                    ? 'bg-[#3C808B] text-white border-[#3C808B]'
                                    : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                    }`}
                            >
                                {p.label}
                            </button>
                        ))}
                    </div>
                </div>
            </div>

            <div className="flex-1 w-full h-full overflow-y-auto">
                {chartsData.length > 0 ? (
                    <div className={`grid gap-4 pb-4 ${chartsData.length > 1 ? 'grid-cols-2' : 'grid-cols-1'}`}>
                        {chartsData.map((chart) => (
                            <div key={chart.key} className="w-full h-[400px] border border-gray-100 rounded-lg p-2 shadow-sm">
                                <Plot
                                    data={chart.traces}
                                    layout={{
                                        autosize: true,
                                        font: { family: 'Inter, sans-serif', color: '#4b5563' },
                                        title: { text: chart.paramInfo.label, font: { size: 14 } },
                                        xaxis: {
                                            title: { text: `${chart.paramInfo.label} (${chart.paramInfo.unit || ''})`, font: { size: 12 } },
                                            side: 'top',
                                            automargin: true
                                        },
                                        yaxis: {
                                            title: { text: 'Depth (m)', font: { size: 12 } },
                                            autorange: 'reversed',
                                            automargin: true
                                        },
                                        showlegend: false, 
                                        hovermode: 'y',
                                        margin: { t: 60, r: 20, l: 50, b: 20 }
                                    }}
                                    useResizeHandler={true}
                                    style={{ width: '100%', height: '100%' }}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        Select parameters to compare
                    </div>
                )}
            </div>
        </div>
    );
};

export default DepthComparison;
