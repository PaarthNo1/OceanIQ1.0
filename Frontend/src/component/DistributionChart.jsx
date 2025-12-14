import React, { useMemo } from 'react';
import Plot from 'react-plotly.js';

const DistributionChart = ({ data, activeParam }) => {
    if (!data || data.length === 0 || !activeParam) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No data available for distribution view
            </div>
        );
    }

    const formatRegionName = (name) => {
        if (!name) return '';
        const lower = name.toLowerCase();
        if (lower.includes('bay of')) return 'Bay of Bengal';
        if (lower.includes('arabian')) return 'Arabian Sea';
        if (lower.includes('andaman')) return 'Andaman Sea';
        if (lower.includes('indian')) return 'Indian Ocean';
        return name.replace(/\b\w/g, l => l.toUpperCase());
    };

    const { processedData, globalMin, globalMax } = useMemo(() => {
        let gMin = Infinity;
        let gMax = -Infinity;

        const processed = data.map(dataset => {
            const values = dataset.rows
                .map(r => Number(r[activeParam.key]))
                .filter(v => !isNaN(v) && v >= 20);

            if (values.length === 0) return null;

            const dMin = Math.min(...values);
            const dMax = Math.max(...values);
            if (dMin < gMin) gMin = dMin;
            if (dMax > gMax) gMax = dMax;

            values.sort((a, b) => a - b);
            const min = values[0];
            const max = values[values.length - 1];
            const q1 = values[Math.floor(values.length * 0.25)];
            const median = values[Math.floor(values.length * 0.5)];
            const q3 = values[Math.floor(values.length * 0.75)];
            const mean = values.reduce((a, b) => a + b, 0) / values.length;
            const iqr = q3 - q1;

            return {
                ...dataset,
                displayName: formatRegionName(dataset.name),
                values,
                stats: { min, q1, median, q3, max, mean, iqr }
            };
        }).filter(Boolean);

        return { processedData: processed, globalMin: gMin, globalMax: gMax };
    }, [data, activeParam]);

    const insightText = useMemo(() => {
        if (processedData.length !== 2) return null;
        const [d1, d2] = processedData;

        const diff = d1.stats.median - d2.stats.median;
        const higher = diff > 0 ? d1.displayName : d2.displayName;
        const lower = diff > 0 ? d2.displayName : d1.displayName;

        let text = `<b>${higher}</b> has a higher median ${activeParam.label.toLowerCase()} (~${Math.max(d1.stats.median, d2.stats.median).toFixed(1)} ${activeParam.unit}) compared to <b>${lower}</b>. `;

        if (Math.abs(d1.stats.iqr - d2.stats.iqr) > 0.5) {
            const wider = d1.stats.iqr > d2.stats.iqr ? d1.displayName : d2.displayName;
            text += `The <b>${wider}</b> exhibits a wider spread, indicating more variability.`;
        } else {
            text += `Both regions show similar variability.`;
        }
        return text;
    }, [processedData, activeParam]);

    const traces = [];

    processedData.forEach(d => {
        traces.push({
            y: d.values,
            type: 'box',
            name: d.displayName,
            boxpoints: 'outliers', 
            jitter: 0,
            pointpos: 0,
            marker: { color: d.color, size: 4, opacity: 0.7 },
            line: { width: 2, color: d.color },
            fillcolor: 'rgba(255,255,255,0.5)', 
            hovertemplate: `
<b>${d.displayName}</b><br>
Max: %{upperfence:.2f} ${activeParam.unit}<br>
Q3: %{q3:.2f} ${activeParam.unit}<br>
Median: %{median:.2f} ${activeParam.unit}<br>
Q1: %{q1:.2f} ${activeParam.unit}<br>
Min: %{lowerfence:.2f} ${activeParam.unit}<br>
<extra></extra>`,
            hoverinfo: 'y+name' 
        });

        traces.push({
            x: [d.displayName],
            y: [d.stats.mean],
            type: 'scatter',
            mode: 'markers',
            name: `${d.displayName} Mean`,
            marker: {
                symbol: 'circle',
                size: 8,
                color: '#FFFFFF',
                line: { color: d.color, width: 2 }
            },
            hoverinfo: 'skip', 
            showlegend: false
        });
    });

    const yRange = [globalMin - 0.2, globalMax + 0.2];

    const layout = {
        autosize: true,
        margin: { t: 20, r: 20, b: 40, l: 60 },
        showlegend: false,
        xaxis: {
            title: { text: '', font: { size: 12, color: '#00324D' } },
            tickfont: { size: 12, color: '#00324D', weight: 'bold' }
        },
        yaxis: {
            title: { text: `<b>${activeParam.label}</b> (${activeParam.unit})`, font: { size: 12, color: '#00324D' } },
            range: yRange, 
            gridcolor: '#E2EEF2',
            zeroline: false
        },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { family: 'Inter, sans-serif', color: '#00324D' },
        hovermode: 'closest' 
    };

    return (
        <div className="w-full h-full flex flex-col">
            <div className="flex-1 min-h-0">
                <Plot
                    data={traces}
                    layout={layout}
                    useResizeHandler={true}
                    style={{ width: '100%', height: '100%' }}
                    config={{ displayModeBar: false }}
                />
            </div>
            {insightText && (
                <div className="mt-2 px-4 py-3 bg-blue-50/50 rounded-lg border border-blue-100 text-xs text-slate-600 leading-relaxed">
                    <div className="flex gap-2">
                        <div className="mt-0.5 min-w-[4px] h-4 rounded-full bg-blue-400"></div>
                        <span dangerouslySetInnerHTML={{ __html: insightText }} />
                    </div>
                </div>
            )}
        </div>
    );
};

export default DistributionChart;
