import React, { useMemo } from 'react';
import Plot from 'react-plotly.js';

const SeasonalityChart = ({ data, activeParam }) => {
    if (!data || data.length === 0 || !activeParam) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No data available for seasonality analysis
            </div>
        );
    }

    const processedData = useMemo(() => {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

        return data.map(dataset => {
            const firstRow = dataset.rows[0] || {};
            const timeKey = ['juld', 'date', 'time', 'timestamp'].find(k => k in firstRow);
            if (!timeKey) return null;

            const monthlySums = new Array(12).fill(0);
            const monthlyCounts = new Array(12).fill(0);

            dataset.rows.forEach(r => {
                const val = Number(r[activeParam.key]);
                const t = r[timeKey];
                if (!isNaN(val) && t) {
                    const date = new Date(t);
                    const monthIndex = date.getMonth(); 
                    monthlySums[monthIndex] += val;
                    monthlyCounts[monthIndex]++;
                } else {
                    
                }
            });

            console.log(`Seasonality Debug [${dataset.name}]:`, { monthlyCounts, monthlySums });

            const rValues = months.map((_, i) => {
                return monthlyCounts[i] > 0 ? monthlySums[i] / monthlyCounts[i] : null;
            });

            const rLoop = [...rValues, rValues[0]];
            const thetaLoop = [...months, months[0]];

            return {
                type: 'scatterpolar',
                mode: 'lines+markers', 
                r: rLoop,
                theta: thetaLoop,
                fill: 'toself',
                name: dataset.name,
                line: { color: dataset.color },
                marker: { size: 6 },
                connectgaps: true 
            };
        }).filter(t => t !== null);

    }, [data, activeParam]);

    if (processedData.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No temporal data found for seasonality
            </div>
        );
    }

    const layout = {
        autosize: true,
        margin: { t: 30, r: 30, b: 30, l: 30 },
        polar: {
            radialaxis: {
                visible: true,
                range: [0, 'auto'], 
                gridcolor: '#E2EEF2',
                linecolor: '#E2EEF2'
            },
            angularaxis: {
                gridcolor: '#E2EEF2',
                linecolor: '#E2EEF2',
                tickfont: { size: 10, color: '#64748B' }
            },
            bgcolor: 'rgba(0,0,0,0)'
        },
        showlegend: true,
        legend: { orientation: 'h', y: -0.1 },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: { family: 'Inter, sans-serif', color: '#00324D' }
    };

    return (
        <div className="w-full h-full">
            <Plot
                data={processedData}
                layout={layout}
                useResizeHandler={true}
                style={{ width: '100%', height: '100%' }}
                config={{ displayModeBar: false }}
            />
        </div>
    );
};

export default SeasonalityChart;
