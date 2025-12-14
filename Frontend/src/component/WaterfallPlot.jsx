import React, { useState, useMemo, useEffect } from 'react';
import Plot from 'react-plotly.js';

const WaterfallPlot = ({ points, parameters, activeFilters }) => {
    const [selectedParams, setSelectedParams] = useState([]);

    const { availableParams, timeKey, depthKey } = useMemo(() => {
        if (!points || points.length === 0) return { availableParams: [] };

        const sample = points[0];
        const tKey = Object.keys(sample).find(k => k.toLowerCase().includes('time') || k.toLowerCase().includes('date') || k.toLowerCase() === 'juld');
        const dKey = Object.keys(sample).find(k => k.toLowerCase().includes('depth'));

        if (!tKey || !dKey) return { availableParams: [] };

        const activeParams = parameters.filter(p => activeFilters[p.key]);

        return { availableParams: activeParams, timeKey: tKey, depthKey: dKey };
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
        if (selectedParams.length === 0 || !timeKey || !depthKey) return [];

        const groupedByTime = {};
        points.forEach(p => {
            const t = p[timeKey];
            if (!groupedByTime[t]) groupedByTime[t] = [];
            groupedByTime[t].push(p);
        });

        const sortedTimes = Object.keys(groupedByTime).sort((a, b) => new Date(a) - new Date(b));

        const samplingRate = Math.ceil(sortedTimes.length / 20);
        const sampledTimes = sortedTimes.filter((_, i) => i % samplingRate === 0);

        return selectedParams.map(paramKey => {
            const paramInfo = availableParams.find(p => p.key === paramKey);
            if (!paramInfo) return null;

            const traces = [];

            sampledTimes.forEach((time, index) => {
                const profile = groupedByTime[time];
                
                profile.sort((a, b) => Number(a[depthKey]) - Number(b[depthKey]));

                const x = []; 
                const y = []; 
                const z = []; 

                profile.forEach(p => {
                    const val = Number(p[paramKey]);
                    const depth = Number(p[depthKey]);
                    if (!isNaN(val) && !isNaN(depth)) {
                        x.push(time);
                        y.push(depth);
                        z.push(val);
                    }
                });

                if (x.length > 0) {
                    traces.push({
                        type: 'scatter3d',
                        mode: 'lines',
                        x: x, 
                        y: z, 
                        z: y, 
                        line: {
                            color: paramInfo.color || '#3C808B',
                            width: 4
                        },
                        name: new Date(time).toLocaleDateString(),
                        hovertemplate: `<b>Date</b>: ${new Date(time).toLocaleDateString()}<br><b>Depth</b>: %{z:.1f}m<br><b>${paramInfo.label}</b>: %{y:.2f} ${paramInfo.unit || ''}<extra></extra>`
                    });
                }
            });

            return {
                key: paramKey,
                paramInfo,
                traces
            };
        }).filter(Boolean);

    }, [points, selectedParams, timeKey, depthKey, availableParams]);

    if (!timeKey || !depthKey || availableParams.length === 0) {
        return <div className="text-center text-gray-500 p-8">Waterfall plot requires Time and Depth data.</div>;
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
                    <div className="flex flex-col gap-8 pb-4">
                        {chartsData.map((chart) => (
                            <div key={chart.key} className="w-full h-[500px] border border-gray-100 rounded-lg p-2 shadow-sm relative">
                                <Plot
                                    data={chart.traces}
                                    layout={{
                                        autosize: true,
                                        font: { family: 'Inter, sans-serif', color: '#4b5563' },
                                        title: { text: `Evolution of ${chart.paramInfo.label}`, font: { size: 14 } },
                                        scene: {
                                            xaxis: { title: 'Time', type: 'date' },
                                            yaxis: { title: `${chart.paramInfo.label} (${chart.paramInfo.unit || ''})` },
                                            zaxis: { title: 'Depth (m)', autorange: 'reversed' },
                                            camera: {
                                                eye: { x: 1.5, y: 1.5, z: 1.2 }
                                            }
                                        },
                                        margin: { t: 40, r: 0, l: 0, b: 0 },
                                        showlegend: false
                                    }}
                                    useResizeHandler={true}
                                    style={{ width: '100%', height: '100%' }}
                                />
                                <div className="absolute bottom-2 right-2 text-xs text-gray-400 bg-white/80 px-2 rounded pointer-events-none">
                                    Interact: Rotate, Zoom, Pan
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="flex items-center justify-center h-full text-gray-400">
                        Select a parameter to view waterfall plot
                    </div>
                )}
            </div>
        </div>
    );
};

export default WaterfallPlot;
