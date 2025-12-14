import React, { useState, useMemo, useEffect } from 'react';
import Plot from 'react-plotly.js';
import DepthComparison from './DepthComparison';
import WaterfallPlot from './WaterfallPlot';
import TSDiagram from './TSDiagram';
import AnomalyChart from './AnomalyChart';

const DataVisualization = ({ points, activeFilters, parameters, activeTab, onTabChange, onTabsAvailable, toggleFilter }) => {
    const [heatmapParamKeys, setHeatmapParamKeys] = useState([]);




    const getTabStyle = (isActive) => ({
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        opacity: isActive ? 1 : 0,
        zIndex: isActive ? 10 : -1,
        pointerEvents: isActive ? 'auto' : 'none',
        backgroundColor: '#fff'
    });

    useEffect(() => {
        if (parameters && activeFilters) {
            const activeParams = parameters.filter(p => activeFilters[p.key]);
            if (activeParams.length > 0 && heatmapParamKeys.length === 0) {
                setHeatmapParamKeys([activeParams[0].key]);
            }
        }
    }, [parameters, activeFilters, heatmapParamKeys]);

    const toggleHeatmapParam = (key) => {
        setHeatmapParamKeys(prev =>
            prev.includes(key) ? prev.filter(k => k !== key) : [...prev, key]
        );
    };

    const chartData = useMemo(() => {
        if (!points || points.length === 0) return null;

        if (!activeFilters || !parameters || parameters.length === 0) {
            return { isScalar: true, reason: 'no_selection' };
        }

        const activeParams = parameters.filter(p => activeFilters[p.key]);
        if (activeParams.length === 0) {
            return { isScalar: true, reason: 'no_selection' };
        }

        const sample = points[0];
        const timeKey = Object.keys(sample).find(k => k.toLowerCase().includes('time') || k.toLowerCase().includes('date') || k.toLowerCase() === 'juld');
        const depthKey = Object.keys(sample).find(k => k.toLowerCase().includes('depth') || k.toLowerCase().includes('pressure') || k.toLowerCase() === 'pres');
        const latKey = Object.keys(sample).find(k => ['lat', 'latitude'].includes(k.toLowerCase()));
        const lonKey = Object.keys(sample).find(k => ['lon', 'long', 'longitude'].includes(k.toLowerCase()));

        const hasTemp = Object.keys(sample).some(k => ['temp', 'temperature', 'sst', 'max_temp'].some(t => k.toLowerCase().includes(t)));
        const hasSal = Object.keys(sample).some(k => ['sal', 'salinity', 'psal'].some(t => k.toLowerCase().includes(t)));
        const hasTSData = hasTemp && hasSal && depthKey;

        if (!timeKey && !depthKey) {
            return { isScalar: true };
        }

        let timeSeriesData = [];
        if (timeKey) {
            timeSeriesData = activeParams.map(param => {
                const timeGroups = new Map();

                points.forEach(p => {
                    if (p[param.key] !== undefined && p[param.key] !== null && p[timeKey]) {
                        const t = new Date(p[timeKey]).getTime();
                        if (!isNaN(t)) {
                            if (!timeGroups.has(t)) {
                                timeGroups.set(t, { sum: 0, count: 0, dateStr: p[timeKey] });
                            }
                            const g = timeGroups.get(t);
                            g.sum += Number(p[param.key]);
                            g.count += 1;
                        }
                    }
                });

                const sortedTimes = Array.from(timeGroups.keys()).sort((a, b) => a - b);
                const x = [];
                const y = [];
                const text = [];

                sortedTimes.forEach(t => {
                    const g = timeGroups.get(t);
                    const avg = g.sum / g.count;
                    x.push(new Date(t).toISOString());
                    y.push(avg);
                    text.push(`Avg: ${avg.toFixed(2)}`);
                });

                return {
                    x,
                    y,
                    text,
                    type: 'scatter',
                    mode: 'lines+markers',
                    name: `Avg ${param.label}`,
                    line: { color: param.color || 'blue', width: 2 },
                    marker: { size: 6 },
                    hovertemplate: `<b>Date</b>: %{x|%d %b %Y}<br><b>Avg ${param.label}</b>: %{y:.2f} ${param.unit || ''}<extra></extra>`
                };
            });
        }

        let depthProfileData = [];
        let gradientData = [];
        let heatmapPlotData = [];
        let heatmapXLabel = 'Index';

        if (depthKey) {
            depthProfileData = activeParams.flatMap(param => {
                const traces = [];

                const validPoints = points.filter(p =>
                    p[param.key] !== undefined && p[param.key] !== null &&
                    p[depthKey] !== undefined && !isNaN(Number(p[depthKey]))
                );

                if (validPoints.length === 0) return [];

                const casts = {};
                validPoints.forEach(p => {
                    const t = timeKey ? p[timeKey] : 'unknown';
                    if (!casts[t]) casts[t] = [];
                    casts[t].push(p);
                });

                const lineX = [];
                const lineY = [];

                Object.values(casts).forEach(castPoints => {
                    castPoints.sort((a, b) => Number(a[depthKey]) - Number(b[depthKey]));

                    castPoints.forEach(p => {
                        lineX.push(p[param.key]);
                        lineY.push(p[depthKey]);
                    });
                    lineX.push(null);
                    lineY.push(null);
                });

                traces.push({
                    x: lineX,
                    y: lineY,
                    type: 'scatter',
                    mode: 'lines',
                    name: 'Profiles (Casts)',
                    line: { color: 'rgba(100, 100, 100, 0.2)', width: 1 },
                    hoverinfo: 'skip',
                    showlegend: false
                });

                const markerX = [];
                const markerY = [];
                const markerTime = [];
                const markerText = [];

                validPoints.forEach(p => {
                    markerX.push(p[param.key]);
                    markerY.push(Number(p[depthKey]));
                    if (timeKey) {
                        markerTime.push(new Date(p[timeKey]).getTime());
                        markerText.push(new Date(p[timeKey]).toLocaleDateString());
                    }
                });

                traces.push({
                    x: markerX,
                    y: markerY,
                    type: 'scatter',
                    mode: 'markers',
                    name: `${param.label} (Time)`,
                    marker: {
                        color: timeKey ? markerTime : param.color || 'blue',
                        colorscale: 'Viridis',
                        showscale: true,
                        colorbar: {
                            title: 'Date',
                            tickvals: timeKey ? [Math.min(...markerTime), Math.max(...markerTime)] : undefined,
                            ticktext: timeKey ? [
                                new Date(Math.min(...markerTime)).toLocaleDateString(),
                                new Date(Math.max(...markerTime)).toLocaleDateString()
                            ] : undefined,
                            len: 0.8
                        },
                        size: 5,
                        opacity: 0.8
                    },
                    text: markerText,
                    hovertemplate: `<b>Depth</b>: %{y:.1f}m<br><b>${param.label}</b>: %{x:.2f} ${param.unit || ''}<br><b>Date</b>: %{text}<extra></extra>`
                });

                const bins = {};
                const BIN_SIZE = 5;
                validPoints.forEach(p => {
                    const d = Number(p[depthKey]);
                    const binIdx = Math.floor(d / BIN_SIZE) * BIN_SIZE;
                    if (!bins[binIdx]) bins[binIdx] = { sum: 0, count: 0 };
                    bins[binIdx].sum += Number(p[param.key]);
                    bins[binIdx].count++;
                });

                const sortedDepths = Object.keys(bins).map(Number).sort((a, b) => a - b);
                const avgX = [];
                const avgY = [];

                sortedDepths.forEach(d => {
                    avgX.push(bins[d].sum / bins[d].count);
                    avgY.push(d + (BIN_SIZE / 2));
                });

                traces.push({
                    x: avgX,
                    y: avgY,
                    type: 'scatter',
                    mode: 'lines',
                    name: `Avg ${param.label}`,
                    line: { color: 'black', width: 3, dash: 'solid' },
                    hovertemplate: `<b>Depth</b>: %{y:.1f}m<br><b>Avg ${param.label}</b>: %{x:.2f} ${param.unit || ''}<extra></extra>`
                });

                return traces;
            });

            const BIN_SIZE = 10;
            gradientData = activeParams.map(param => {
                const bins = {};

                points.forEach(p => {
                    const d = Number(p[depthKey]);
                    const v = Number(p[param.key]);
                    if (!isNaN(d) && !isNaN(v)) {
                        const binIndex = Math.floor(d / BIN_SIZE) * BIN_SIZE;
                        if (!bins[binIndex]) bins[binIndex] = { sum: 0, count: 0, depthSum: 0 };
                        bins[binIndex].sum += v;
                        bins[binIndex].depthSum += d;
                        bins[binIndex].count += 1;
                    }
                });

                const sortedBins = Object.keys(bins).map(Number).sort((a, b) => a - b);
                const avgDepths = [];
                const avgValues = [];
                const gradients = [];

                sortedBins.forEach((binDepth, i) => {
                    const bin = bins[binDepth];
                    const avgVal = bin.sum / bin.count;
                    const avgDepth = bin.depthSum / bin.count;

                    avgDepths.push(avgDepth);
                    avgValues.push(avgVal);

                    if (i > 0) {
                        const prevVal = avgValues[i - 1];
                        const prevDepth = avgDepths[i - 1];
                        const deltaDepth = avgDepth - prevDepth;

                        if (deltaDepth > 0.1) {
                            const gradient = (avgVal - prevVal) / deltaDepth;
                            gradients.push(gradient);
                        } else {
                            gradients.push(0);
                        }
                    } else {
                        gradients.push(0);
                    }
                });

                return {
                    paramName: param.label,
                    color: param.color,
                    avgProfile: {
                        x: avgValues,
                        y: avgDepths,
                        type: 'scatter',
                        mode: 'lines+markers',
                        name: `Avg ${param.label}`,
                        line: { color: param.color, width: 3 },
                        orientation: 'v',
                        hovertemplate: `<b>Depth</b>: %{y:.1f}m<br><b>Avg ${param.label}</b>: %{x:.2f} ${param.unit || ''}<extra></extra>`
                    },
                    gradientProfile: {
                        x: gradients,
                        y: avgDepths,
                        type: 'bar',
                        name: `${param.label} Change/m`,
                        marker: { color: param.color, opacity: 0.6 },
                        orientation: 'h',
                        hovertemplate: `<b>Depth</b>: %{y:.1f}m<br><b>Change</b>: %{x:.4f} ${param.unit || ''}/m<extra></extra>`
                    }
                };
            });

            if (heatmapParamKeys.length > 0) {
                heatmapPlotData = heatmapParamKeys.map(paramKey => {
                    const param = parameters.find(p => p.key === paramKey);
                    if (!param) return null;

                    let xKey = null;
                    let xType = 'index';

                    let timeRange = 0;
                    let latRange = 0;
                    let lonRange = 0;

                    if (timeKey) {
                        const times = points.map(p => new Date(p[timeKey]).getTime()).filter(t => !isNaN(t));
                        if (times.length > 0) timeRange = Math.max(...times) - Math.min(...times);
                    }
                    if (latKey) {
                        const lats = points.map(p => Number(p[latKey])).filter(l => !isNaN(l));
                        if (lats.length > 0) latRange = Math.max(...lats) - Math.min(...lats);
                    }
                    if (lonKey) {
                        const lons = points.map(p => Number(p[lonKey])).filter(l => !isNaN(l));
                        if (lons.length > 0) lonRange = Math.max(...lons) - Math.min(...lons);
                    }

                    if (timeRange > 3600000) {
                        xKey = timeKey;
                        xType = 'time';
                        heatmapXLabel = 'Time';
                    } else if (latRange > 0.01 || lonRange > 0.01) {
                        if (latRange >= lonRange) {
                            xKey = latKey;
                            xType = 'value';
                            heatmapXLabel = 'Latitude';
                        } else {
                            xKey = lonKey;
                            xType = 'value';
                            heatmapXLabel = 'Longitude';
                        }
                    } else {
                        xKey = null;
                        xType = 'index';
                        heatmapXLabel = 'Profile Index';
                    }

                    const rawData = [];
                    points.forEach((p, i) => {
                        const d = Number(p[depthKey]);
                        const v = Number(p[paramKey]);

                        let xVal;
                        if (xType === 'time') xVal = new Date(p[xKey]).getTime();
                        else if (xType === 'value') xVal = Number(p[xKey]);
                        else xVal = i;

                        if (!isNaN(d) && !isNaN(v) && (xType === 'index' || !isNaN(xVal))) {
                            rawData.push({ x: xVal, y: d, z: v });
                        }
                    });

                    if (rawData.length > 0) {
                        rawData.sort((a, b) => a.x - b.x);

                        const uniqueX = [];
                        const xMap = new Map();

                        rawData.forEach(p => {
                            const roundedX = xType === 'time' ? p.x : Math.round(p.x * 10000) / 10000;
                            if (!xMap.has(roundedX)) {
                                xMap.set(roundedX, uniqueX.length);
                                uniqueX.push(roundedX);
                            }
                        });

                        const maxDepth = Math.max(...rawData.map(p => p.y));
                        const minDepth = Math.min(...rawData.map(p => p.y));
                        const depthBinSize = (maxDepth - minDepth) / 50 || 5;

                        const yBins = [];
                        for (let d = minDepth; d <= maxDepth + depthBinSize; d += depthBinSize) {
                            yBins.push(d);
                        }

                        const zMatrix = Array(yBins.length).fill(null).map(() => Array(uniqueX.length).fill(null));

                        rawData.forEach(p => {
                            const xVal = xType === 'time' ? p.x : Math.round(p.x * 10000) / 10000;
                            const xIdx = xMap.get(xVal);

                            let yIdx = Math.floor((p.y - minDepth) / depthBinSize);
                            if (yIdx >= yBins.length) yIdx = yBins.length - 1;

                            if (zMatrix[yIdx][xIdx] === null) {
                                zMatrix[yIdx][xIdx] = p.z;
                            } else {
                                zMatrix[yIdx][xIdx] = (zMatrix[yIdx][xIdx] + p.z) / 2;
                            }
                        });

                        return {
                            key: paramKey,
                            data: [{
                                x: xType === 'time' ? uniqueX.map(t => new Date(t).toISOString()) : uniqueX,
                                y: yBins,
                                z: zMatrix,
                                type: 'contour',
                                colorscale: 'RdBu',
                                reversescale: true,
                                connectgaps: true,
                                contours: {
                                    coloring: 'heatmap',
                                    showlabels: true
                                },
                                name: param.label,
                                colorbar: {
                                    title: param.unit || '',
                                    titleside: 'right'
                                },
                                hovertemplate: `<b>${heatmapXLabel}</b>: %{x}<br><b>Depth</b>: %{y:.1f}m<br><b>${param.label}</b>: %{z:.2f} ${param.unit || ''}<extra></extra>`
                            }],
                            param,
                            xLabel: heatmapXLabel,
                            xType
                        };
                    }
                    return null;
                }).filter(Boolean);
            }
        }

        return {
            timeSeriesData,
            depthProfileData,
            gradientData,
            heatmapPlotData,
            heatmapXLabel,
            hasTime: !!timeKey,
            hasDepth: !!depthKey,
            hasTSData,
            isScalar: false,
            activeParams
        };
    }, [points, activeFilters, parameters, heatmapParamKeys]);

    useEffect(() => {
        if (chartData && onTabsAvailable) {
            const tabs = [];
            if (chartData.hasTime) tabs.push('time');
            if (chartData.hasDepth) {
                tabs.push('depth');
                tabs.push('gradient');
                tabs.push('heatmap');
                tabs.push('comparison');
                tabs.push('waterfall');
            }
            if (chartData.hasTSData) tabs.push('ts-diagram');
            if (chartData.hasTime) tabs.push('anomaly');

            onTabsAvailable(tabs);
        }
    }, [chartData, onTabsAvailable]);

    if (!chartData) return null;

    const commonLayout = {
        autosize: true,
        font: { family: 'Inter, sans-serif', color: '#4b5563' },
        showlegend: true,
        legend: { orientation: 'h', y: -0.2 },
        hovermode: 'closest',
        plot_bgcolor: '#ffffff',
        paper_bgcolor: '#ffffff',
    };

    if (chartData.isScalar) {
        const isNoSelection = chartData.reason === 'no_selection';
        const firstAvailableParam = parameters && parameters.length > 0 ? parameters[0] : null;

        return (
            <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4 mt-6 relative">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Data Trends</h2>
                <div className="flex gap-4 border-b border-gray-200 mb-4 opacity-50">
                    <button className="pb-2 px-4 font-medium text-gray-400 cursor-not-allowed" disabled>Time Series</button>
                    <button className="pb-2 px-4 font-medium text-gray-400 cursor-not-allowed" disabled>Depth Profile</button>
                </div>
                <div className="relative w-full h-[400px]">
                    <div className="absolute inset-0 blur-sm opacity-30 pointer-events-none">
                        <Plot
                            data={[{ x: [1], y: [1], type: 'scatter' }]}
                            layout={{ ...commonLayout, title: 'Graph Preview' }}
                            useResizeHandler={true}
                            style={{ width: '100%', height: '100%' }}
                        />
                    </div>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="bg-white/95 backdrop-blur-sm rounded-lg shadow-lg p-8 max-w-md text-center border-2 border-[#3C808B]">
                            {isNoSelection ? (
                                <>
                                    <h3 className="text-lg font-semibold text-gray-800 mb-2">No Data Parameter Selected</h3>
                                    <p className="text-gray-600 mb-4">Please select a parameter from the <b>Filters & Controls</b> section to see graphs.</p>
                                </>
                            ) : (
                                <>
                                    <h3 className="text-lg font-semibold text-gray-800 mb-2">Single Point Data Detected</h3>
                                    <p className="text-gray-600">Search for trend data to visualize graphs.</p>
                                </>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="bg-white rounded-xl shadow-md border border-gray-200 p-4 mt-6">


            <div className="flex flex-wrap gap-2 border-b border-gray-200 mb-4 pb-2">
                {chartData.hasTime && (
                    <button
                        className={`pb-2 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'time' ? 'text-[#3C808B] border-b-2 border-[#3C808B]' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => onTabChange('time')}
                    >
                        Time Series
                    </button>
                )}
                {chartData.hasDepth && (
                    <>
                        <button
                            className={`pb-2 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'depth' ? 'text-[#3C808B] border-b-2 border-[#3C808B]' : 'text-gray-500 hover:text-gray-700'}`}
                            onClick={() => onTabChange('depth')}
                        >
                            Depth Profile
                        </button>
                        <button
                            className={`pb-2 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'gradient' ? 'text-[#3C808B] border-b-2 border-[#3C808B]' : 'text-gray-500 hover:text-gray-700'}`}
                            onClick={() => onTabChange('gradient')}
                        >
                            Gradient Analysis
                        </button>
                        <button
                            className={`pb-2 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'heatmap' ? 'text-[#3C808B] border-b-2 border-[#3C808B]' : 'text-gray-500 hover:text-gray-700'}`}
                            onClick={() => onTabChange('heatmap')}
                        >
                            Heatmap
                        </button>
                        <button
                            className={`pb-2 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'comparison' ? 'text-[#3C808B] border-b-2 border-[#3C808B]' : 'text-gray-500 hover:text-gray-700'}`}
                            onClick={() => onTabChange('comparison')}
                        >
                            Comparison
                        </button>
                        <button
                            className={`pb-2 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'waterfall' ? 'text-[#3C808B] border-b-2 border-[#3C808B]' : 'text-gray-500 hover:text-gray-700'}`}
                            onClick={() => onTabChange('waterfall')}
                        >
                            Waterfall
                        </button>
                    </>
                )}
                {chartData.hasTSData && (
                    <button
                        className={`pb-2 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'ts-diagram' ? 'text-[#3C808B] border-b-2 border-[#3C808B]' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => onTabChange('ts-diagram')}
                    >
                        T-S Diagram
                    </button>
                )}
                {chartData.hasTime && (
                    <button
                        className={`pb-2 px-4 font-medium transition-colors whitespace-nowrap ${activeTab === 'anomaly' ? 'text-[#3C808B] border-b-2 border-[#3C808B]' : 'text-gray-500 hover:text-gray-700'}`}
                        onClick={() => onTabChange('anomaly')}
                    >
                        Anomaly
                    </button>
                )}
            </div>

            <div className="w-full h-[550px] relative">

                {chartData.hasTime && (
                    <div style={{ display: activeTab === 'time' ? 'block' : 'none', height: '100%', width: '100%' }}>
                        <Plot
                            data={chartData.timeSeriesData}
                            layout={{
                                ...commonLayout,
                                title: 'Parameter vs Time',
                                xaxis: {
                                    title: { text: 'Time', font: { size: 14, weight: 'bold' } },
                                    automargin: true,
                                    tickformat: '%d %b %Y'
                                },
                                yaxis: {
                                    title: { text: 'Value', font: { size: 14, weight: 'bold' } },
                                    automargin: true
                                },
                                margin: { t: 50, r: 20, l: 60, b: 80 }
                            }}
                            useResizeHandler={true}
                            style={{ width: '100%', height: '100%' }}
                        />
                    </div>
                )}

                {chartData.hasDepth && (
                    <div style={{ display: activeTab === 'depth' ? 'block' : 'none', height: '100%', width: '100%' }}>
                        <Plot
                            data={chartData.depthProfileData}
                            layout={{
                                ...commonLayout,
                                title: 'Parameter vs Depth',
                                xaxis: {
                                    title: { text: 'Value', font: { size: 14, weight: 'bold' } },
                                    side: 'top',
                                    automargin: true
                                },
                                yaxis: {
                                    title: { text: 'Depth (m)', font: { size: 14, weight: 'bold' } },
                                    autorange: 'reversed',
                                    automargin: true
                                },
                                margin: { t: 80, r: 20, l: 70, b: 40 }
                            }}
                            useResizeHandler={true}
                            style={{ width: '100%', height: '100%' }}
                        />
                    </div>
                )}

                {chartData.hasDepth && (
                    <div style={{ display: activeTab === 'gradient' ? 'grid' : 'none', height: '100%', width: '100%' }} className="grid-cols-2 gap-4">
                        <Plot
                            data={chartData.gradientData.map(d => d.avgProfile)}
                            layout={{
                                ...commonLayout,
                                title: 'Avg Value vs Depth (10m bins)',
                                xaxis: {
                                    title: { text: 'Avg Value', font: { size: 12, weight: 'bold' } },
                                    side: 'top',
                                    automargin: true
                                },
                                yaxis: {
                                    title: { text: 'Depth (m)', font: { size: 12, weight: 'bold' } },
                                    autorange: 'reversed',
                                    automargin: true
                                },
                                margin: { t: 80, r: 20, l: 60, b: 40 }
                            }}
                            useResizeHandler={true}
                            style={{ width: '100%', height: '100%' }}
                        />
                        <Plot
                            data={chartData.gradientData.map(d => d.gradientProfile)}
                            layout={{
                                ...commonLayout,
                                title: 'Rate of Change per Meter',
                                xaxis: {
                                    title: { text: 'Change / Meter', font: { size: 12, weight: 'bold' } },
                                    side: 'top',
                                    automargin: true
                                },
                                yaxis: {
                                    title: { text: 'Depth (m)', font: { size: 12, weight: 'bold' } },
                                    autorange: 'reversed',
                                    automargin: true
                                },
                                margin: { t: 80, r: 20, l: 60, b: 40 }
                            }}
                            useResizeHandler={true}
                            style={{ width: '100%', height: '100%' }}
                        />
                    </div>
                )}

                {chartData.hasDepth && (
                    <div style={{ display: activeTab === 'heatmap' ? 'flex' : 'none', height: '100%', width: '100%', flexDirection: 'column' }}>

                        <div className="flex flex-wrap justify-end gap-2 mb-2">
                            {chartData.activeParams.map(p => (
                                <button
                                    key={p.key}
                                    onClick={() => toggleHeatmapParam(p.key)}
                                    className={`px-3 py-1 text-xs font-medium rounded-full border transition-colors ${heatmapParamKeys.includes(p.key)
                                        ? 'bg-[#3C808B] text-white border-[#3C808B]'
                                        : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50'
                                        }`}
                                >
                                    {p.label}
                                </button>
                            ))}
                        </div>

                        <div className="flex-1 w-full h-full overflow-y-auto">
                            {chartData.heatmapPlotData.length > 0 ? (
                                <div className="flex flex-col gap-4 pb-4">
                                    {chartData.heatmapPlotData.map((heatmap, index) => (
                                        <div key={heatmap.key} className="w-full h-[300px] border border-gray-100 rounded-lg p-2 shadow-sm">
                                            <Plot
                                                data={heatmap.data}
                                                layout={{
                                                    ...commonLayout,
                                                    title: `Section: ${heatmap.param.label}`,
                                                    xaxis: {
                                                        title: { text: heatmap.xLabel, font: { size: 12 } },
                                                        automargin: true,
                                                        tickformat: heatmap.xType === 'time' ? '%d %b %Y' : undefined
                                                    },
                                                    yaxis: {
                                                        title: { text: 'Depth (m)', font: { size: 12 } },
                                                        autorange: 'reversed',
                                                        automargin: true
                                                    },
                                                    margin: { t: 40, r: 20, l: 60, b: 60 }
                                                }}
                                                useResizeHandler={true}
                                                style={{ width: '100%', height: '100%' }}
                                            />
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-400">
                                    Select a parameter to view heatmap
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {chartData.hasDepth && (
                    <div style={{ display: activeTab === 'comparison' ? 'block' : 'none', height: '100%', width: '100%' }}>
                        <DepthComparison
                            points={points}
                            parameters={parameters}
                            activeFilters={activeFilters}
                        />
                    </div>
                )}

                {chartData.hasDepth && (
                    <div style={{ display: activeTab === 'waterfall' ? 'block' : 'none', height: '100%', width: '100%' }}>
                        <WaterfallPlot
                            points={points}
                            parameters={parameters}
                            activeFilters={activeFilters}
                        />
                    </div>
                )}

                {chartData.hasTSData && (
                    <div style={{ display: activeTab === 'ts-diagram' ? 'block' : 'none', height: '100%', width: '100%' }}>
                        <TSDiagram
                            points={points}
                            parameters={parameters}
                        />
                    </div>
                )}

                {chartData.hasTime && (
                    <div style={{ display: activeTab === 'anomaly' ? 'block' : 'none', height: '100%', width: '100%' }}>
                        <AnomalyChart
                            points={points}
                            parameters={parameters}
                            activeFilters={activeFilters}
                        />
                    </div>
                )}
            </div>
        </div>
    );
};

export default DataVisualization;
