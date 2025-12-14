import React from 'react';
import Plot from 'react-plotly.js';

const TimeSeriesChart = ({ data, activeParam }) => {
    if (!data || data.length === 0 || !activeParam) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No data available for time series view
            </div>
        );
    }

    const processMonthlyData = (ds) => {
        const firstRow = ds.rows[0] || {};
        const timeKey = ['juld', 'date', 'time', 'timestamp'].find(k => k in firstRow);
        const depthKey = ['depth', 'depth_m', 'depth m', 'pressure', 'pres'].find(k => k in firstRow);

        if (!timeKey) return null;

        const monthlySums = {};
        const monthlyCounts = {};

        ds.rows.forEach(r => {
            if (depthKey && Number(r[depthKey]) > 10) return;

            const val = Number(r[activeParam.key]);
            const t = r[timeKey];
            if (!isNaN(val) && t) {
                const date = new Date(t);
                const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // YYYY-MM

                if (!monthlySums[monthKey]) {
                    monthlySums[monthKey] = 0;
                    monthlyCounts[monthKey] = 0;
                }
                monthlySums[monthKey] += val;
                monthlyCounts[monthKey]++;
            }
        });

        const monthlyMeans = {};
        Object.keys(monthlySums).forEach(k => {
            monthlyMeans[k] = monthlySums[k] / monthlyCounts[k];
        });

        return monthlyMeans;
    };

    const traces = data.map(dataset => {
        const firstRow = dataset.rows[0] || {};
        const timeKey = ['juld', 'date', 'time', 'timestamp'].find(k => k in firstRow);
        const depthKey = ['depth', 'depth_m', 'depth m', 'pressure', 'pres'].find(k => k in firstRow);

        if (!timeKey) return null;

        const validRows = dataset.rows
            .filter(r => r[activeParam.key] !== undefined && r[activeParam.key] !== null && !isNaN(Number(r[activeParam.key])))
            .filter(r => {
                
                if (depthKey) {
                    return Number(r[depthKey]) <= 10;
                }
                return true;
            })
            .sort((a, b) => new Date(a[timeKey]) - new Date(b[timeKey]));

        return {
            x: validRows.map(r => r[timeKey]),
            y: validRows.map(r => Number(r[activeParam.key])),
            type: 'scatter',
            mode: 'lines+markers', 
            name: dataset.name,
            line: { color: dataset.color, width: 2 },
            marker: { size: 4 }, 
            hovertemplate: `<b>${dataset.name}</b><br>Time: %{x}<br>Surface ${activeParam.label}: %{y} ${activeParam.unit}<br><i>(Depth < 10m)</i><extra></extra>`
        };
    }).filter(t => t !== null);

    if (data.length === 2) {
        const ds1 = data[0];
        const ds2 = data[1];
        const means1 = processMonthlyData(ds1);
        const means2 = processMonthlyData(ds2);

        if (means1 && means2) {
            const commonMonths = Object.keys(means1).filter(k => k in means2).sort();

            if (commonMonths.length > 0) {
                const deltaValues = commonMonths.map(m => means1[m] - means2[m]);

                traces.push({
                    x: commonMonths.map(m => `${m}-01`), 
                    y: deltaValues,
                    type: 'scatter',
                    mode: 'lines',
                    name: `Δ (${ds1.name} - ${ds2.name})`,
                    line: { color: '#64748B', width: 2, dash: 'dot' }, 
                    yaxis: 'y2',
                    hovertemplate: `<b>Delta Trend</b><br>Month: %{x|%b %Y}<br>Diff: %{y:.2f} ${activeParam.unit}<extra></extra>`
                });
            }
        }
    }

    if (traces.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No time data found in datasets
            </div>
        );
    }

    const layout = {
        autosize: true,
        margin: { t: 30, r: 50, b: 50, l: 50 }, 
        showlegend: true,
        legend: { orientation: 'h', y: 1.1 },
        xaxis: {
            title: { text: 'Time', font: { size: 12, color: '#00324D' } },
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
        yaxis2: {
            title: { text: 'Delta (Difference)', font: { size: 12, color: '#64748B' } },
            overlaying: 'y',
            side: 'right',
            showgrid: false,
            zeroline: true,
            zerolinecolor: '#64748B'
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

export default TimeSeriesChart;
