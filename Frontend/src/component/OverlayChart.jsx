import React from 'react';
import Plot from 'react-plotly.js';

const OverlayChart = ({ data, activeParam }) => {
    if (!data || data.length === 0 || !activeParam) {
        return (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">
                No data available for visualization
            </div>
        );
    }

    const yAxisLabel = 'Depth (m)';
    const yAxisReverse = true; 

    const traces = data.map(dataset => {
        const validRows = dataset.rows.filter(r => {
            const hasParam = r[activeParam.key] !== undefined && r[activeParam.key] !== null && !isNaN(Number(r[activeParam.key]));
            
            const depthVal = r.depth || r.depth_m || r['depth m'] || r.pressure || r.pres;
            const hasDepth = depthVal !== undefined && depthVal !== null && !isNaN(Number(depthVal));
            return hasParam && hasDepth;
        });

        if (validRows.length === 0) {
            return {
                x: [null],
                y: [null],
                type: 'scatter',
                mode: 'markers+lines',
                name: `${dataset.name} (No Data)`,
                line: { color: 'gray', width: 1, dash: 'dot' },
                marker: { opacity: 0 },
                hoverinfo: 'none',
                showlegend: true,
                visible: 'legendonly' 
            };
        }

        const sortedRows = [...validRows].sort((a, b) => {
            const getDepth = (row) => Number(row.depth || row.depth_m || row['depth m'] || row.pressure || row.pres || 0);
            return getDepth(a) - getDepth(b);
        });

        return {
            x: sortedRows.map(r => Number(r[activeParam.key])),
            y: sortedRows.map(r => Number(r.depth || r.depth_m || r['depth m'] || r.pressure || r.pres)),
            type: 'scatter',
            mode: 'markers+lines',
            name: dataset.name,
            line: {
                color: dataset.color,
                width: 3, 
                shape: 'spline' 
            },
            marker: {
                size: 6, 
                symbol: 'circle',
                opacity: 0.7
            },
            hovertemplate: `<b>${dataset.name}</b><br>${activeParam.label}: %{x} ${activeParam.unit}<br>Depth: %{y} m<extra></extra>`
        };
    });

    const missingDatasets = data.filter(ds => {
        const validRows = ds.rows.filter(r => {
            const hasParam = r[activeParam.key] !== undefined && r[activeParam.key] !== null && !isNaN(Number(r[activeParam.key]));
            const depthVal = r.depth || r.depth_m || r['depth m'] || r.pressure || r.pres;
            const hasDepth = depthVal !== undefined && depthVal !== null && !isNaN(Number(depthVal));
            return hasParam && hasDepth;
        });
        return validRows.length === 0;
    });

    const layout = {
        autosize: true,
        margin: { t: 30, r: 20, b: 50, l: 70 },
        showlegend: true,
        legend: {
            orientation: 'h',
            yanchor: 'bottom',
            y: 1.02,
            xanchor: 'right',
            x: 1,
            font: { size: 12, family: 'Inter, sans-serif' }
        },
        xaxis: {
            title: {
                text: `<b>${activeParam.label}</b> (${activeParam.unit})`,
                font: { size: 13, color: '#00324D', family: 'Inter, sans-serif' }
            },
            gridcolor: '#E2EEF2',
            zeroline: true,
            zerolinecolor: '#94A3B8',
            tickfont: { size: 11, color: '#64748B' },
            side: 'bottom'
        },
        yaxis: {
            title: {
                text: `<b>${yAxisLabel}</b>`,
                font: { size: 13, color: '#00324D', family: 'Inter, sans-serif' }
            },
            autorange: 'reversed',
            gridcolor: '#E2EEF2',
            zeroline: true,
            zerolinecolor: '#94A3B8',
            tickfont: { size: 11, color: '#64748B' }
        },
        hovermode: 'y unified', 
        paper_bgcolor: 'rgba(0,0,0,0)',
        plot_bgcolor: 'rgba(0,0,0,0)',
        font: {
            family: 'Inter, sans-serif',
            color: '#00324D'
        },
        shapes: [
            
            {
                type: 'line',
                xref: 'paper',
                x0: 0,
                x1: 1,
                yref: 'y',
                y0: 50,
                y1: 50,
                line: {
                    color: '#94A3B8',
                    width: 1,
                    dash: 'dash'
                }
            },
          
            {
                type: 'line',
                xref: 'paper',
                x0: 0,
                x1: 1,
                yref: 'y',
                y0: 200,
                y1: 200,
                line: {
                    color: '#94A3B8',
                    width: 1,
                    dash: 'dash'
                }
            }
        ],
        annotations: [
            {
                xref: 'paper',
                yref: 'y',
                x: 1,
                y: 50,
                text: 'Mixed Layer (50m)',
                showarrow: false,
                xanchor: 'right',
                yanchor: 'bottom',
                font: { size: 10, color: '#64748B' }
            },
            {
                xref: 'paper',
                yref: 'y',
                x: 1,
                y: 200,
                text: 'Thermocline (200m)',
                showarrow: false,
                xanchor: 'right',
                yanchor: 'bottom',
                font: { size: 10, color: '#64748B' }
            },
            
            ...(missingDatasets.length > 0 ? [{
                xref: 'paper',
                yref: 'paper',
                x: 0.5,
                y: 0.5,
                text: `Missing Data: ${missingDatasets.map(d => d.name).join(', ')}`,
                showarrow: false,
                font: { size: 14, color: '#94A3B8' },
                bgcolor: 'rgba(255, 255, 255, 0.8)',
                bordercolor: '#E2EEF2',
                borderwidth: 1,
                borderpad: 4
            }] : [])
        ]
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

export default OverlayChart;
