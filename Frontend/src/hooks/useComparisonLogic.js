import { useState, useEffect } from 'react';


const useComparisonLogic = (datasets) => {
    const [availableParams, setAvailableParams] = useState([]);

    const EXCLUDED_KEYS = new Set([
        'depth', 'depth_m', 'depth m', 'pressure', 'pres',
        'lat', 'latitude', 'lon', 'longitude', 'long',
        'time', 'date', 'timestamp', 'year', 'month', 'day',
        'index', 'id', '_id'
    ]);

    useEffect(() => {
        if (!datasets || datasets.length === 0) {
            setAvailableParams([]);
            return;
        }

        const allKeys = new Set();
        const paramMetadata = {}; 

        datasets.forEach(ds => {
            if (ds.parameters) {
                ds.parameters.forEach(p => {
                    const normalizedKey = p.key.toLowerCase();
                    if (!EXCLUDED_KEYS.has(normalizedKey)) {
                        allKeys.add(p.key);
                        if (!paramMetadata[p.key]) {
                            paramMetadata[p.key] = {
                                label: p.label,
                                unit: p.unit,
                                color: p.color,
                                type: p.type
                            };
                        }
                    }
                });
            }
        });

        const validDatasets = datasets.filter(ds => ds.parameters && ds.parameters.length > 0);
        const total = validDatasets.length;

        const processedParams = Array.from(allKeys).map(key => {
            const datasetsWithParam = validDatasets.filter(ds =>
                ds.parameters && ds.parameters.some(p => p.key === key)
            );

            const count = datasetsWithParam.length;
            const status = (total > 0 && count === total) ? 'Common' : 'Partial';

            return {
                key,
                ...paramMetadata[key],
                status,
                completeness: `${count}/${total}`, 
                missingIn: validDatasets.filter(ds => !datasetsWithParam.includes(ds)).map(ds => ds.name)
            };
        });

        processedParams.sort((a, b) => {
            if (a.status === 'Common' && b.status !== 'Common') return -1;
            if (a.status !== 'Common' && b.status === 'Common') return 1;
            return a.label.localeCompare(b.label);
        });

        setAvailableParams(processedParams);

    }, [datasets]);

    return { availableParams, interpolateToGrid };
};


const interpolateToGrid = (sourceRows, depthKey, targetKey, targetDepths) => {
    const sorted = [...sourceRows]
        .filter(r => r[depthKey] !== undefined && r[targetKey] !== undefined && !isNaN(r[depthKey]) && !isNaN(r[targetKey]))
        .sort((a, b) => Number(a[depthKey]) - Number(b[depthKey]));

    if (sorted.length < 2) return targetDepths.map(() => null);

    const x = sorted.map(r => Number(r[depthKey]));
    const y = sorted.map(r => Number(r[targetKey]));

    return targetDepths.map(targetD => {
        if (targetD < x[0] || targetD > x[x.length - 1]) return null; 

        const i = x.findIndex(d => d >= targetD);
        if (i === 0) return y[0]; 
        if (i === -1) return null;

        const x0 = x[i - 1];
        const x1 = x[i];
        const y0 = y[i - 1];
        const y1 = y[i];

        if (x1 === x0) return y0; 

        return y0 + (targetD - x0) * (y1 - y0) / (x1 - x0);
    });
};

export default useComparisonLogic;
