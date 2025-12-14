import React, { useMemo } from 'react';
import Plot from 'react-plotly.js';

const TSDiagram = ({ points, parameters }) => {
    const { tempKey, salKey, depthKey, tempParam, salParam } = useMemo(() => {
        if (!points || points.length === 0 || !parameters) return {};

        const sample = points[0];

        const tKey = Object.keys(sample).find(k => ['temp', 'temperature', 'sst', 'max_temp', 'min_temp'].some(term => k.toLowerCase().includes(term)));
        const sKey = Object.keys(sample).find(k => ['sal', 'salinity', 'psal', 'max_salinity', 'min_sal'].some(term => k.toLowerCase().includes(term)));
        const dKey = Object.keys(sample).find(k => k.toLowerCase().includes('depth'));

        const tParam = parameters.find(p => p.key === tKey);
        const sParam = parameters.find(p => p.key === sKey);

        return { tempKey: tKey, salKey: sKey, depthKey: dKey, tempParam: tParam, salParam: sParam };
    }, [points, parameters]);

    const chartData = useMemo(() => {
        if (!tempKey || !salKey || !depthKey) return null;

        const x = []; 
        const y = []; 
        const z = []; 

        points.forEach(p => {
            const t = Number(p[tempKey]);
            const s = Number(p[salKey]);
            const d = Number(p[depthKey]);

            if (!isNaN(t) && !isNaN(s) && !isNaN(d)) {
                x.push(s);
                y.push(t);
                z.push(d);
            }
        });

        return [{
            x,
            y,
            mode: 'markers',
            type: 'scatter',
            marker: {
                color: z,
                colorscale: 'Jet',
                showscale: true,
                colorbar: {
                    title: 'Depth (m)',
                    titleside: 'right'
                },
                size: 8,
                opacity: 0.7
            },
            hovertemplate: `<b>Salinity</b>: %{x:.2f} PSU<br><b>Temp</b>: %{y:.2f} °C<br><b>Depth</b>: %{marker.color:.1f}m<extra></extra>`
        }];
    }, [points, tempKey, salKey, depthKey]);

    if (!tempKey || !salKey) {
        return (
            <div className="flex items-center justify-center h-full text-gray-500 p-8">
                <div className="text-center">
                    <p className="font-semibold mb-2">Data Missing</p>
                    <p>T-S Diagram requires both Temperature and Salinity data.</p>
                </div>
            </div>
        );
    }

    return (
        <div className="w-full h-full min-h-[400px]">
            <Plot
                data={chartData}
                layout={{
                    autosize: true,
                    font: { family: 'Inter, sans-serif', color: '#4b5563' },
                    title: 'Temperature-Salinity Diagram',
                    xaxis: {
                        title: { text: salParam?.label || 'Salinity (PSU)', font: { size: 14, weight: 'bold' } },
                        automargin: true
                    },
                    yaxis: {
                        title: { text: tempParam?.label || 'Temperature (°C)', font: { size: 14, weight: 'bold' } },
                        automargin: true
                    },
                    hovermode: 'closest',
                    margin: { t: 50, r: 20, l: 60, b: 60 }
                }}
                useResizeHandler={true}
                style={{ width: '100%', height: '100%' }}
            />
        </div>
    );
};

export default TSDiagram;
