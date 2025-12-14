import React, { useState, useMemo, useEffect } from 'react';
import Plot from 'react-plotly.js';

const AnomalyChart = ({ points, parameters, activeFilters }) => {
    const [selectedParams, setSelectedParams] = useState([]);

    const { availableParams, timeKey } = useMemo(() => {
        if (!points || points.length === 0) return { availableParams: [] };

        const sample = points[0];
        const tKey = Object.keys(sample).find(k => k.toLowerCase().includes('time') || k.toLowerCase().includes('date') || k.toLowerCase() === 'juld');

        if (!tKey) return { availableParams: [] };

        const activeParams = parameters.filter(p => activeFilters[p.key]);

        return { availableParams: activeParams, timeKey: tKey };
    }, [points, activeFilters, parameters]);

    useEffect(() => {
        if (availableParams.length > 0 && selectedParams.length === 0) {
            setSelectedParams([availableParams[0].key]);
        }
    }, [availableParams]);

    const toggleParam = (key) => {
        setSelectedParams(prev =>
            prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
        );
    };

    const chartsData = useMemo(() => {
        if (selectedParams.length === 0 || !timeKey) return [];

        return selectedParams.map(paramKey => {
            const paramInfo = availableParams.find(p => p.key === paramKey);
            if (!paramInfo) return null;

            const validPoints = points.filter(p => !isNaN(Number(p[paramKey])) && p[timeKey]);

            if (validPoints.length === 0) return null;

            const values = validPoints.map(p => Number(p[paramKey]));
            const sum = values.reduce((a, b) => a + b, 0);
            const mean = sum / values.length;

            validPoints.sort((a, b) => new Date(a[timeKey]) - new Date(b[timeKey]));

            const x = [];
            const y = [];
            const colors = [];
            const rawValues = [];

            validPoints.forEach(p => {
                const val = Number(p[paramKey]);
                const anomaly = val - mean;

                x.push(p[timeKey]);
                y.push(anomaly);
                colors.push(anomaly >= 0 ? '#EF4444' : '#3B82F6'); 
                rawValues.push(val);
            });

            return {
                key: paramKey,
                paramInfo,
                mean,
                data: [{
                    x,
                    y,
                    type: 'bar',
                    marker: { color: colors },
                    name: paramInfo.label,
                    hovertemplate: `<b>Date</b>: %{x|%d %b %Y}<br><b>Value</b>: %{customdata:.2f} ${paramInfo.unit || ''}<br><b>Anomaly</b>: %{y:+.2f}<extra></extra>`,
                    customdata: rawValues
                }]
            };
        }).filter(Boolean);
    }, [points, selectedParams, timeKey, availableParams]);

    if (!timeKey || availableParams.length === 0) {
        return <div className="text-center text-gray-500 p-8">Anomaly chart requires Time data.</div>;
    }

    return (
        <div className="flex flex-col h-full w-full">
            <div className="flex flex-wrap gap-2 mb-2 px-2">
                {availableParams.map(p => (
                    <button
                        key={p.key}
                        onClick={() => toggleParam(p.key)}
                        className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors ${selectedParams.includes(p.key)
                            ? 'bg-[#3C808B] text-white border-[#3C808B]'
                            : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                            }`}
                    >
                        {p.label}
                    </button>
                ))}
            </div>

            <div className="flex-1 w-full h-full overflow-y-auto">
                {chartsData.length > 0 ? (
                    <div className="flex flex-col gap-4 pb-4">
                        {chartsData.map((chart, index) => (
                            <div key={chart.key} className="w-full h-[300px] border border-gray-100 rounded-lg p-2 shadow-sm">
                                <div className="text-sm text-gray-500 mb-1 px-2">
                                    Global Mean: <b>{chart.mean.toFixed(2)} {chart.paramInfo.unit}</b>
                                </div>
                                <Plot
                                    data={chart.data}
                                    layout={{
                                        autosize: true,
                                        font: { family: 'Inter, sans-serif', color: '#4b5563' },
                                        title: {
                                            text: `Anomaly: ${chart.paramInfo.label}`,
                                            font: { size: 14 }
                                        },
                                        xaxis: {
                                            title: { text: 'Time', font: { size: 12 } },
                                            automargin: true,
                                            tickformat: '%d %b %Y',
                                            showspikes: true,
                                            spikemode: 'across',
                                            spikethickness: 1,
                                            spikedash: 'solid',
                                            spikecolor: '#9CA3AF'
                                        },
                                        yaxis: {
                                            title: { text: `Deviation (${chart.paramInfo.unit})`, font: { size: 12 } },
                                            automargin: true
                                        },
                                        margin: { t: 40, r: 20, l: 60, b: 60 },
                                        showlegend: false,
                                        hovermode: 'x',
                                        hoverdistance: 100,
                                        spikedistance: 100
                                    }}
                                    useResizeHandler={true}
                                    style={{ width: '100%', height: '100%' }}
                                />
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        Select a parameter to view anomalies
                    </div>
                )}
            </div>
        </div>
    );
};

export default AnomalyChart;
