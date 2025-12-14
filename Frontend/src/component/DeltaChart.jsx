import React, { useMemo } from 'react';
import Plot from 'react-plotly.js';
import { AlertTriangle } from 'lucide-react';

const DeltaChart = ({ datasets, activeParam, interpolateToGrid }) => {
    
    if (!datasets || datasets.length !== 2 || !activeParam) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm gap-2">
                <AlertTriangle className="w-6 h-6 text-amber-500" />
                <span>Delta view requires exactly 2 datasets.</span>
            </div>
        );
    }

    const [ds1, ds2] = datasets;

    const hasData1 = ds1.rows.some(r => r[activeParam.key] !== undefined && r[activeParam.key] !== null);
    const hasData2 = ds2.rows.some(r => r[activeParam.key] !== undefined && r[activeParam.key] !== null);

    if (!hasData1 || !hasData2) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm gap-2">
                <AlertTriangle className="w-8 h-8 text-gray-300" />
                <p>Unable to calculate difference.</p>
                <p className="text-xs text-gray-500">
                    {!hasData1 && !hasData2 ? "Both datasets are" : !hasData1 ? `${ds1.name} is` : `${ds2.name} is`} missing {activeParam.label} data.
                </p>
            </div>
        );
    }

    const processedData = useMemo(() => {
        const getDepthKey = (rows) => {
            if (!rows || rows.length === 0) return null;
            return ['depth', 'depth_m', 'depth m', 'pressure', 'pres'].find(k => k in rows[0]);
        };

        const depthKey1 = getDepthKey(ds1.rows);
        const depthKey2 = getDepthKey(ds2.rows);

        if (!depthKey1 || !depthKey2 || !interpolateToGrid) {
            return null;
        }

        const depths1 = ds1.rows.map(r => Number(r[depthKey1])).filter(d => !isNaN(d));
        const depths2 = ds2.rows.map(r => Number(r[depthKey2])).filter(d => !isNaN(d));
        const minDepth = Math.max(Math.min(...depths1), Math.min(...depths2)); 
        const maxDepth = Math.min(Math.max(...depths1), Math.max(...depths2)); 

        if (minDepth >= maxDepth) return []; 

        const grid = [];
        for (let d = Math.ceil(minDepth); d <= Math.floor(maxDepth); d += 5) { 
            grid.push(d);
        }

        const vals1 = interpolateToGrid(ds1.rows, depthKey1, activeParam.key, grid);
        const vals2 = interpolateToGrid(ds2.rows, depthKey2, activeParam.key, grid);

        return grid.map((depth, i) => {
            if (vals1[i] === null || vals2[i] === null) return null;
            return {
                y: depth,
                delta: vals1[i] - vals2[i] 
            };
        }).filter(d => d !== null);

    }, [ds1, ds2, activeParam, interpolateToGrid]);

    if (!processedData || processedData.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center h-full text-gray-400 text-sm gap-2">
                <span>No overlapping depth range for comparison.</span>
            </div>
        );
    }

    const yAxisLabel = 'Depth (m)';
    const yAxisReverse = true;

    const posTrace = {
        x: processedData.map(d => d.delta >= 0 ? d.delta : 0),
        y: processedData.map(d => d.y),
        type: 'scatter',
        mode: 'lines',
        fill: 'tozerox',
        name: `${ds1.name} > ${ds2.name}`,
        line: { width: 0 },
        fillcolor: 'rgba(34, 197, 94, 0.4)', 
        showlegend: true,
        hovertemplate: `<b>+ Diff</b><br>Delta: %{x:.2f} ${activeParam.unit}<br>${yAxisLabel}: %{y} m<extra></extra>`
    };

    const negTrace = {
        x: processedData.map(d => d.delta < 0 ? d.delta : 0),
        y: processedData.map(d => d.y),
        type: 'scatter',
        mode: 'lines',
        fill: 'tozerox',
        name: `${ds2.name} > ${ds1.name}`,
        line: { width: 0 },
        fillcolor: 'rgba(239, 68, 68, 0.4)', 
        showlegend: true,
        hovertemplate: `<b>- Diff</b><br>Delta: %{x:.2f} ${activeParam.unit}<br>${yAxisLabel}: %{y} m<extra></extra>`
    };

    const layout = {
        autosize: true,
        margin: { t: 30, r: 20, b: 50, l: 70 },
        xaxis: {
            title: { text: `<b>Delta (${ds1.name} - ${ds2.name})</b>`, font: { size: 12, color: '#00324D' } },
            gridcolor: '#E2EEF2',
            zeroline: true,
            zerolinecolor: '#000',
            zerolinewidth: 1
        },
        yaxis: {
            title: { text: `<b>${yAxisLabel}</b>`, font: { size: 12, color: '#00324D' } },
            autorange: 'reversed',
            gridcolor: '#E2EEF2'
        },
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        hovermode: 'closest',
        font: { family: 'Inter, sans-serif', color: '#00324D' },
        legend: { orientation: 'h', y: 1.1 }
    };

    return (
        <div className="w-full h-full">
            <Plot
                data={[posTrace, negTrace]}
                layout={layout}
                useResizeHandler={true}
                style={{ width: '100%', height: '100%' }}
                config={{ displayModeBar: false }}
            />
        </div>
    );
};

export default DeltaChart;
