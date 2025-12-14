import React, { useMemo } from 'react';
import Plot from 'react-plotly.js';

const CorrelationChart = ({ data, activeParam }) => {
    if (!data || data.length === 0 || !activeParam) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No data available for correlation analysis
            </div>
        );
    }

    const calculateRegression = (x, y) => {
        const n = x.length;
        if (n < 2) return null;

        const sumX = x.reduce((a, b) => a + b, 0);
        const sumY = y.reduce((a, b) => a + b, 0);
        const sumXY = x.reduce((a, b, i) => a + b * y[i], 0);
        const sumXX = x.reduce((a, b) => a + b * b, 0);

        const slope = (n * sumXY - sumX * sumY) / (n * sumXX - sumX * sumX);
        const intercept = (sumY - slope * sumX) / n;

        return { slope, intercept };
    };

    const traces = useMemo(() => {
        const allTraces = [];

        data.forEach(dataset => {
            const points = dataset.rows
                .filter(r => {
                    const val = Number(r[activeParam.key]);
                    const lat = Number(r.lat);
                    return !isNaN(val) && !isNaN(lat);
                })
                .map(r => ({ x: Number(r.lat), y: Number(r[activeParam.key]) }));

            if (points.length === 0) return;

            const x = points.map(p => p.x);
            const y = points.map(p => p.y);

            allTraces.push({
                x: x,
                y: y,
                mode: 'markers',
                type: 'scatter',
                name: dataset.name,
                marker: { color: dataset.color, size: 6, opacity: 0.6 },
                hovertemplate: `<b>${dataset.name}</b><br>Lat: %{x:.2f}°<br>${activeParam.label}: %{y} ${activeParam.unit}<extra></extra>`
            });

            const reg = calculateRegression(x, y);
            if (reg) {
                const minX = Math.min(...x);
                const maxX = Math.max(...x);
                const lineX = [minX, maxX];
                const lineY = [reg.slope * minX + reg.intercept, reg.slope * maxX + reg.intercept];

                allTraces.push({
                    x: lineX,
                    y: lineY,
                    mode: 'lines',
                    type: 'scatter',
                    name: `${dataset.name} Trend`,
                    line: { color: dataset.color, width: 2, dash: 'dash' },
                    showlegend: false,
                    hoverinfo: 'skip'
                });
            }
        });

        return allTraces;
    }, [data, activeParam]);

    if (traces.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No valid spatial data found
            </div>
        );
    }

    const layout = {
        autosize: true,
        margin: { t: 30, r: 20, b: 50, l: 50 },
        showlegend: true,
        legend: { orientation: 'h', y: 1.1 },
        xaxis: {
            title: { text: 'Latitude (North-South Gradient)', font: { size: 12, color: '#00324D' } },
            gridcolor: '#E2EEF2',
            zeroline: true,
            zerolinecolor: '#94A3B8'
        },
        yaxis: {
            title: { text: `<b>${activeParam.label}</b> (${activeParam.unit})`, font: { size: 12, color: '#00324D' } },
            gridcolor: '#E2EEF2',
            zeroline: true,
            zerolinecolor: '#94A3B8'
        },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { family: 'Inter, sans-serif', color: '#00324D' }
    };

    return (
        <div className="w-full h-full">
            <Plot
                data={traces}
                layout={layout}
                useResizeHandler={true}
                style={{ width: '100%', height: '100%' }}
                config={{ displayModeBar: false }}
            />
        </div>
    );
};

export default CorrelationChart;
