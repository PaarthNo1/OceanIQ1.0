import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router';
import axios from 'axios';
import { ArrowLeft, Map as MapIcon, BarChart2, Activity, Droplets, Thermometer, RefreshCw, Download, Layers, AlertCircle, AlertTriangle, Clock, TrendingUp, Check, Sparkles } from 'lucide-react';
import ComparisonMap from '../component/ComparisonMap';
import OverlayChart from '../component/OverlayChart';
import DeltaChart from '../component/DeltaChart';
import DiffTable from '../component/DiffTable';
import DistributionChart from '../component/DistributionChart';
import TimeSeriesChart from '../component/TimeSeriesChart';
import SeasonalityChart from '../component/SeasonalityChart';
import CorrelationChart from '../component/CorrelationChart';
import MonthlyStatsTable from '../component/MonthlyStatsTable';
import ComparisonRawData from '../component/ComparisonRawData';
import useComparisonLogic from '../hooks/useComparisonLogic';
import toast from 'react-hot-toast';
import OceanLogo from '../Assets/Oceanlogo2.svg';

// handel edge to match the backend response 
const PARAMETER_SCHEMA_MAP = {
    // temp
    'max_temp': ['Max Temperature', '°C', 'red'],
    'max_temperature': ['Max Temperature', '°C', 'red'],
    'maximum_temperature': ['Max Temperature', '°C', 'red'],
    'maximum temperature': ['Max Temperature', '°C', 'red'],
    'max temp': ['Max Temperature', '°C', 'red'],
    'min_temp': ['Min Temperature', '°C', 'red'],
    'min_temperature': ['Min Temperature', '°C', 'red'],
    'minimum_temperature': ['Min Temperature', '°C', 'red'],
    'minimum temperature': ['Min Temperature', '°C', 'red'],
    'min temp': ['Min Temperature', '°C', 'red'],
    'mean_temp': ['Mean Temperature', '°C', 'red'],
    'mean_temperature': ['Mean Temperature', '°C', 'red'],
    'mean temperature': ['Mean Temperature', '°C', 'red'],
    'temp': ['Temperature', '°C', 'red'],
    'temperature': ['Temperature', '°C', 'red'],
    'temperture': ['Temperature', '°C', 'red'],
    'sst': ['Sea Surface Temp', '°C', 'red'],

    // Salinity
    'sal': ['Salinity', 'PSU', 'blue'],
    'salinity': ['Salinity', 'PSU', 'blue'],
    'psal': ['Salinity', 'PSU', 'blue'],
    'max_sal': ['Max Salinity', 'PSU', 'blue'],
    'max_salinity': ['Max Salinity', 'PSU', 'blue'],
    'maximum_salinity': ['Max Salinity', 'PSU', 'blue'],
    'maximum salinity': ['Max Salinity', 'PSU', 'blue'],
    'max salinity': ['Max Salinity', 'PSU', 'blue'],
    'min_sal': ['Min Salinity', 'PSU', 'blue'],
    'min_salinity': ['Min Salinity', 'PSU', 'blue'],
    'minimum_salinity': ['Min Salinity', 'PSU', 'blue'],
    'minimum salinity': ['Min Salinity', 'PSU', 'blue'],
    'min salinity': ['Min Salinity', 'PSU', 'blue'],
    'mean_sal': ['Mean Salinity', 'PSU', 'blue'],
    'mean_salinity': ['Mean Salinity', 'PSU', 'blue'],
    'mean salinity': ['Mean Salinity', 'PSU', 'blue'],

    // Oxygen
    'doxy': ['Dissolved Oxygen', 'µmol/kg', 'green'],
    'oxygen': ['Dissolved Oxygen', 'µmol/kg', 'green'],
    'dissolved_oxygen': ['Dissolved Oxygen', 'µmol/kg', 'green'],
    'do': ['Dissolved Oxygen', 'µmol/kg', 'green'],
    'o2': ['Dissolved Oxygen', 'µmol/kg', 'green'],
    'max_doxy': ['Max Dissolved Oxygen', 'µmol/kg', 'green'],
    'max_oxygen': ['Max Dissolved Oxygen', 'µmol/kg', 'green'],
    'maximum_oxygen': ['Max Dissolved Oxygen', 'µmol/kg', 'green'],
    'min_doxy': ['Min Dissolved Oxygen', 'µmol/kg', 'green'],
    'min_oxygen': ['Min Dissolved Oxygen', 'µmol/kg', 'green'],
    'minimum_oxygen': ['Min Dissolved Oxygen', 'µmol/kg', 'green'],
    'mean_doxy': ['Mean Dissolved Oxygen', 'µmol/kg', 'green'],
    'mean_oxygen': ['Mean Dissolved Oxygen', 'µmol/kg', 'green'],
    'mean oxygen': ['Mean Dissolved Oxygen', 'µmol/kg', 'green'],

    // Chlorophyll
    'chla': ['Chlorophyll-a', 'mg/m³', 'purple'],
    'chl': ['Chlorophyll-a', 'mg/m³', 'purple'],
    'chlorophyll': ['Chlorophyll-a', 'mg/m³', 'purple'],
    'chlorophyll-a': ['Chlorophyll-a', 'mg/m³', 'purple'],
    'mean_chla': ['Mean Chlorophyll-a', 'mg/m³', 'purple'],
    'mean_chl': ['Mean Chlorophyll-a', 'mg/m³', 'purple'],
    'mean_chlorophyll': ['Mean Chlorophyll-a', 'mg/m³', 'purple'],

    // Nitrate
    'nitrate': ['Nitrate', 'µmol/kg', 'brown'],
    'no3': ['Nitrate', 'µmol/kg', 'brown'],
    'mean_nitrate': ['Mean Nitrate', 'µmol/kg', 'brown'],
    'mean_no3': ['Mean Nitrate', 'µmol/kg', 'brown'],

    // pH
    'ph': ['pH', 'pH', 'orange'],
    'ph_value': ['pH', 'pH', 'orange'],
    'mean_ph': ['Mean pH', 'pH', 'orange'],

    // Depth 
    'depth': ['Depth', 'meters', 'gray'],
    'depth_m': ['Depth', 'meters', 'gray'],
    'depth m': ['Depth', 'meters', 'gray'],
    'pressure': ['Pressure', 'dbar', 'gray'],
    'pres': ['Pressure', 'dbar', 'gray'],
};

const identifyParameters = (rows) => {
    if (!rows || rows.length === 0) return [];
    const firstRow = rows[0];
    const paramList = [];

    Object.keys(firstRow).forEach((originalKey) => {
        const normalizedKey = originalKey.toLowerCase().trim();
        if (PARAMETER_SCHEMA_MAP[normalizedKey] && !isNaN(Number(firstRow[originalKey]))) {
            const [label, unit, color] = PARAMETER_SCHEMA_MAP[normalizedKey];
            let type = 'number';
            if (['depth', 'depth_m', 'depth m', 'pressure', 'pres'].includes(normalizedKey)) {
                type = 'depth';
            }
            paramList.push({ key: originalKey, label, unit, color, type });
        }
    });
    return paramList;
};

const ComparisonAnalytics = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const [loading, setLoading] = useState(true);
    const [comparisonMeta, setComparisonMeta] = useState(null);
    const [liveData, setLiveData] = useState([]);
    const [diffTableData, setDiffTableData] = useState([]);
    const [activeChartParam, setActiveChartParam] = useState(null);
    const [metricMode, setMetricMode] = useState('Mean'); 

    const { availableParams, interpolateToGrid } = useComparisonLogic(liveData);

    const { hasDepth, hasTime } = useMemo(() => {
        let depth = false;
        let time = false;

        for (const ds of liveData) {
            if (ds.rows && ds.rows.length > 0) {
                const firstRow = ds.rows[0];
                if (['depth', 'depth_m', 'depth m', 'pressure', 'pres'].some(k => k in firstRow)) {
                    depth = true;
                }
                if (['juld', 'date', 'time', 'timestamp'].some(k => k in firstRow)) {
                    time = true;
                }
            }
            if (depth && time) break;
        }
        return { hasDepth: depth, hasTime: time };
    }, [liveData]);

    useEffect(() => {
        if (!location.state) {
            toast.error("No comparison data found. Please select sessions to compare.");
            navigate('/comparison');
            return;
        }
        setComparisonMeta(location.state);
    }, [location.state, navigate]);

    useEffect(() => {
        if (!comparisonMeta) return;

        const controller = new AbortController();
        const DATASET_COLORS = ['#00E5FF', '#FF5722', '#651FFF', '#00C853', '#FFD600']; // Teal, Orange, Purple, Green, Yellow

        const fetchLiveComparisonData = async () => {
            setLoading(true);
            try {
                const queries = comparisonMeta.datasets.map(dataset => {
                    let question = dataset.queryText || dataset.label;
                    if (question) {
                        question = question.replace(/\s-\s\d{1,2}\/\d{1,2}\/\d{4}.*$/, '');
                    }
                    const scientificQuestion = `${metricMode} ${question}`;

                    return {
                        question: scientificQuestion,
                        top_k: 5
                    };
                });

                const payload = { queries };
                console.log("Sending batch query to backend:comparision", payload);

              
                const pythonRes = await axios.post('http://localhost:8000/nl_query/batch', payload, {
                    signal: controller.signal,
                    withCredentials: true
                });

                const batchResponse = pythonRes.data;
                console.log("Received batch data from backend:comparision", batchResponse);

                const processedResults = comparisonMeta.datasets.map((dataset, idx) => {
                    const result = batchResponse[idx];

                    if (result && result.status === 'success' && result.data) {
                        const identifiedParams = identifyParameters(result.data.rows);
                        return {
                            id: dataset.sessionId || dataset.label,
                            name: dataset.label,
                            color: DATASET_COLORS[idx % DATASET_COLORS.length],
                            rows: result.data.rows || [],
                            parameters: identifiedParams
                        };
                    } else {
                        console.error(`Failed to fetch data for ${dataset.label}`, result?.message || "Unknown error");
                        return {
                            id: dataset.sessionId || dataset.label,
                            name: dataset.label,
                            color: DATASET_COLORS[idx % DATASET_COLORS.length],
                            rows: [],
                            parameters: [],
                            error: true
                        };
                    }
                });

                setLiveData(processedResults);

            } catch (error) {
                if (axios.isCancel(error)) {
                    console.log("Request canceled");
                } else {
                    console.error("Failed to init comparison", error);
                    toast.error("Failed to load comparison data");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchLiveComparisonData();
        return () => controller.abort();
    }, [comparisonMeta, metricMode]);

    useEffect(() => {
        if (availableParams.length > 0) {
            if (activeChartParam) {
                const exists = availableParams.find(p => p.key === activeChartParam.key);
                if (exists) setActiveChartParam(exists);
                else setActiveChartParam(availableParams[0]);
            } else {
                setActiveChartParam(availableParams[0]);
            }
        }
    }, [availableParams]);

    useEffect(() => {
        if (liveData.length === 0 || availableParams.length === 0 || !activeChartParam) return;

        const metric = activeChartParam;
        const statsRows = [];

        const surfRow = { metric: hasDepth ? `Surface ${metric.label}` : `Mean ${metric.label}`, values: {}, delta: "-", deltaColor: "text-gray-500", unit: metric.unit };
        const surfVals = [];

        const deepRow = hasDepth ? { metric: `Deep ${metric.label} (>500m)`, values: {}, delta: "-", deltaColor: "text-gray-500", unit: metric.unit } : null;
        const deepVals = [];

        const maxRow = { metric: `Max ${metric.label}`, values: {}, delta: "-", deltaColor: "text-gray-500", unit: metric.unit };
        const maxVals = [];

        const minRow = { metric: `Min ${metric.label}`, values: {}, delta: "-", deltaColor: "text-gray-500", unit: metric.unit };
        const minVals = [];

        const biasRow = { metric: `Avg Difference (Bias)`, values: {}, delta: "-", deltaColor: "text-gray-500", unit: metric.unit };

        let minDepth = Infinity;
        let maxDepth = -Infinity;

        liveData.forEach(ds => {
            const validRows = ds.rows.filter(r => r[metric.key] !== undefined && r[metric.key] !== null);
            if (validRows.length > 0) {
                const depthKey = ['depth', 'depth_m', 'depth m', 'pressure', 'pres'].find(k => k in validRows[0]);

                if (depthKey) {
                    const depths = validRows.map(r => Number(r[depthKey]));
                    minDepth = Math.min(minDepth, ...depths);
                    maxDepth = Math.max(maxDepth, ...depths);
                }

                const values = validRows.map(r => Number(r[metric.key]));

                if (depthKey) {
                    const surfData = validRows.filter(r => Number(r[depthKey]) <= 10).map(r => Number(r[metric.key]));
                    const surfAvg = surfData.length > 0 ? surfData.reduce((a, b) => a + b, 0) / surfData.length : null;
                    surfRow.values[ds.name] = surfAvg !== null ? surfAvg.toFixed(2) : "N/A";
                    if (surfAvg !== null) surfVals.push(surfAvg);

                    if (deepRow) {
                        const deepData = validRows.filter(r => Number(r[depthKey]) > 500).map(r => Number(r[metric.key]));
                        const deepAvg = deepData.length > 0 ? deepData.reduce((a, b) => a + b, 0) / deepData.length : null;
                        deepRow.values[ds.name] = deepAvg !== null ? deepAvg.toFixed(2) : "N/A";
                        if (deepAvg !== null) deepVals.push(deepAvg);
                    }
                } else {
                    const mean = values.reduce((a, b) => a + b, 0) / values.length;
                    surfRow.values[ds.name] = mean.toFixed(2);
                    surfVals.push(mean);
                    if (deepRow) deepRow.values[ds.name] = "N/A";
                }

                // Max
                const max = Math.max(...values);
                maxRow.values[ds.name] = max.toFixed(2);
                maxVals.push(max);

                // Min
                const min = Math.min(...values);
                minRow.values[ds.name] = min.toFixed(2);
                minVals.push(min);

            } else {
                [surfRow, deepRow, maxRow, minRow].forEach(r => { if (r) r.values[ds.name] = "N/A" });
            }
        });

     
        if (liveData.length >= 2) {
            const ds1 = liveData[0];
            const ds2 = liveData[1];

            if (hasDepth && minDepth !== Infinity && maxDepth !== -Infinity) {
                const grid = [];
                for (let d = Math.ceil(minDepth); d <= Math.floor(maxDepth); d += 5) {
                    grid.push(d);
                }
                if (grid.length > 0) {
                    const depthKey1 = ds1.rows.length > 0 ? ['depth', 'depth_m', 'depth m', 'pressure', 'pres'].find(k => k in ds1.rows[0]) : null;
                    const depthKey2 = ds2.rows.length > 0 ? ['depth', 'depth_m', 'depth m', 'pressure', 'pres'].find(k => k in ds2.rows[0]) : null;

                    if (depthKey1 && depthKey2) {
                        const interp1 = interpolateToGrid(ds1.rows, depthKey1, metric.key, grid);
                        const interp2 = interpolateToGrid(ds2.rows, depthKey2, metric.key, grid);
                        let sumDiff = 0;
                        let count = 0;
                        for (let i = 0; i < grid.length; i++) {
                            if (interp1[i] !== null && interp2[i] !== null) {
                                sumDiff += (interp1[i] - interp2[i]);
                                count++;
                            }
                        }
                        if (count > 0) {
                            const bias = sumDiff / count;
                            biasRow.delta = `${bias > 0 ? '+' : ''}${bias.toFixed(2)} ${metric.unit}`;
                            biasRow.deltaColor = bias > 0 ? "text-red-600" : "text-blue-600";
                            biasRow.values[ds1.name] = "(Ref)";
                            biasRow.values[ds2.name] = "vs Ref";
                        }
                    }
                }
            } else {
                // Simple Diff of Means
                const val1 = Number(surfRow.values[ds1.name]);
                const val2 = Number(surfRow.values[ds2.name]);
                if (!isNaN(val1) && !isNaN(val2)) {
                    const bias = val1 - val2;
                    biasRow.delta = `${bias > 0 ? '+' : ''}${bias.toFixed(2)} ${metric.unit}`;
                    biasRow.deltaColor = bias > 0 ? "text-red-600" : "text-blue-600";
                    biasRow.values[ds1.name] = "(Ref)";
                    biasRow.values[ds2.name] = "vs Ref";
                }
            }
        }

        const calculatePValue = (vals1, vals2) => {
            const n1 = vals1.length;
            const n2 = vals2.length;
            if (n1 < 2 || n2 < 2) return "N/A";

            const m1 = vals1.reduce((a, b) => a + b, 0) / n1;
            const m2 = vals2.reduce((a, b) => a + b, 0) / n2;

            const v1 = vals1.reduce((a, b) => a + Math.pow(b - m1, 2), 0) / (n1 - 1);
            const v2 = vals2.reduce((a, b) => a + Math.pow(b - m2, 2), 0) / (n2 - 1);

            if (v1 === 0 && v2 === 0) return "1.00";

            const se = Math.sqrt((v1 / n1) + (v2 / n2));
            const t = Math.abs((m1 - m2) / se);

            // Simple p-value approximation for large N
            const p = Math.exp(-0.717 * t - 0.416 * t * t);

            if (p < 0.001) return "< 0.001 ***";
            if (p < 0.01) return "< 0.01 **";
            if (p < 0.05) return "< 0.05 *";
            return p.toFixed(3);
        };

        const calcDelta = (vals, row, rawVals1, rawVals2) => {
            if (vals.length >= 2) {
                const diff = vals[0] - vals[1];
                const sign = diff > 0 ? "+" : "";
                row.delta = `${sign}${diff.toFixed(2)} ${metric.unit}`;
                row.deltaColor = diff > 0 ? "text-red-600" : "text-blue-600";

                if (rawVals1 && rawVals2) {
                    row.pValue = calculatePValue(rawVals1, rawVals2);
                }
            }
        };

        let surfRaw1, surfRaw2, deepRaw1, deepRaw2;
        if (liveData.length === 2) {
          
        }

        const rawDataMap = {}; 

        liveData.forEach(ds => {
            rawDataMap[ds.name] = { surf: [], deep: [], all: [] };
            const validRows = ds.rows.filter(r => r[metric.key] !== undefined && r[metric.key] !== null);
            if (validRows.length > 0) {
                const depthKey = ['depth', 'depth_m', 'depth m', 'pressure', 'pres'].find(k => k in validRows[0]);
                const values = validRows.map(r => Number(r[metric.key]));
                rawDataMap[ds.name].all = values;

                if (depthKey) {
                    rawDataMap[ds.name].surf = validRows.filter(r => Number(r[depthKey]) <= 10).map(r => Number(r[metric.key]));
                    rawDataMap[ds.name].deep = validRows.filter(r => Number(r[depthKey]) > 500).map(r => Number(r[metric.key]));
                } else {
                    rawDataMap[ds.name].surf = values; 
                }
            }
        });

        if (liveData.length === 2) {
            const name1 = liveData[0].name;
            const name2 = liveData[1].name;
            surfRaw1 = rawDataMap[name1].surf;
            surfRaw2 = rawDataMap[name2].surf;
            deepRaw1 = rawDataMap[name1].deep;
            deepRaw2 = rawDataMap[name2].deep;
        }

        calcDelta(surfVals, surfRow, surfRaw1, surfRaw2);
        if (deepRow) calcDelta(deepVals, deepRow, deepRaw1, deepRaw2);
        calcDelta(maxVals, maxRow); 
        calcDelta(minVals, minRow);

        statsRows.push(surfRow);
        if (deepRow) statsRows.push(deepRow);
        statsRows.push(maxRow, minRow);
        setDiffTableData(statsRows);

    }, [liveData, activeChartParam, interpolateToGrid, hasDepth]);

    const [currentStep, setCurrentStep] = useState(0);

    const loadingSteps = [
        { label: "Analyzing query with RAG...", duration: 3000 },
        { label: "Fetching metadata...", duration: 5000 },
        { label: "Processing context with LLM...", duration: 8000 },
        { label: "Generating SQL query...", duration: 7000 },
        { label: "Executing query on PostgreSQL...", duration: 10000 },
        { label: "Calculating regional comparison metrics...", duration: 5000 },
        { label: "Applying spatial & temporal analytics...", duration: 5000 },
        { label: "Preparing visualization...", duration: 3000 }
    ];

    useEffect(() => {
        if (loading) {
            setCurrentStep(0);
            let accumulatedTime = 0;

            const timeouts = loadingSteps.map((step, index) => {
                const timeout = setTimeout(() => {
                    setCurrentStep(index);
                }, accumulatedTime);
                accumulatedTime += step.duration;
                return timeout;
            });

            return () => {
                timeouts.forEach(clearTimeout);
            };
        }
    }, [loading]);

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F4FAFC] flex items-center justify-center font-sans">
                <div className="flex flex-col items-center justify-center w-full max-w-md">
                    <div className="mb-6 relative">
                        <div className="w-20 h-20 bg-gradient-to-br from-[#0078A6] to-[#00324D] rounded-full flex items-center justify-center shadow-xl z-10 relative">
                            <img src={OceanLogo} alt="OceanIQ" className="w-12 h-12 " />
                        </div>
                        <div className="absolute top-0 left-0 w-20 h-20 bg-[#0078A6] rounded-full animate-ping opacity-20"></div>
                    </div>

                    <h3 className="text-2xl font-bold text-[#00324D] mb-10">Processing Request</h3>

                    <div className="w-full space-y-6 px-8">
                        {loadingSteps.map((step, index) => {
                            const isActive = index === currentStep;
                            const isCompleted = index < currentStep;
                            const isPending = index > currentStep;

                            return (
                                <div key={index} className={`flex items-center gap-4 transition-all duration-500 ${isPending ? 'opacity-30' : 'opacity-100'}`}>
                                    <div className="relative shrink-0">
                                        {isCompleted ? (
                                            <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center border border-green-200 shadow-sm">
                                                <Check className="w-4 h-4 text-green-600" />
                                            </div>
                                        ) : isActive ? (
                                            <div className="w-8 h-8 border-2 border-[#0078A6] border-t-transparent rounded-full animate-spin"></div>
                                        ) : (
                                            <div className="w-8 h-8 bg-gray-100 rounded-full border border-gray-200"></div>
                                        )}
                                        {index < loadingSteps.length - 1 && (
                                            <div className={`absolute top-8 left-1/2 -translate-x-1/2 w-0.5 h-6 ${isCompleted ? 'bg-green-200' : 'bg-gray-100'}`}></div>
                                        )}
                                    </div>
                                    <span className={`text-sm font-medium ${isActive ? 'text-[#0078A6] scale-105 font-semibold' : isCompleted ? 'text-gray-600' : 'text-gray-400'} transition-all duration-300`}>
                                        {step.label}
                                    </span>
                                    {isActive && (
                                        <Sparkles className="w-4 h-4 text-[#0078A6] animate-pulse ml-auto" />
                                    )}
                                </div>
                            );
                        })}
                    </div>
                </div>
            </div>
        );
    }

    if (!comparisonMeta) return null;

    const hasCommonParams = availableParams.some(p => p.status === 'Common');

    return (
        <div className="h-screen bg-[#F4FAFC] text-[#00324D] flex flex-col overflow-hidden font-sans">
            <header className="bg-white border-b border-[#E2EEF2] px-4 py-3 flex items-center justify-between shadow-sm z-20 h-16 shrink-0">
                <div className="flex items-center gap-4">
                    <button onClick={() => navigate('/comparison')} className="p-2 hover:bg-gray-100 rounded-full text-[#6B7B88]">
                        <ArrowLeft className="w-5 h-5" />
                    </button>
                    <div className="flex flex-col">
                        <h1 className="text-lg font-bold text-[#00324D] tracking-tight hidden md:block">{comparisonMeta.title}</h1>
                        <div className="flex items-center gap-1 text-[10px] text-gray-400 font-medium uppercase tracking-wider">
                            <span>Mode:</span>
                            <span className="text-[#0078A6]">{metricMode}</span>
                        </div>
                    </div>
                </div>

                <div className="flex gap-2 overflow-x-auto no-scrollbar max-w-md">
                    {availableParams.map(param => (
                        <button
                            key={param.key}
                            onClick={() => setActiveChartParam(param)}
                            className={`px-3 py-1 text-xs rounded-full border transition-all flex items-center gap-1 whitespace-nowrap ${activeChartParam?.key === param.key
                                ? 'bg-[#0078A6] text-white border-[#0078A6] shadow-sm'
                                : 'bg-white text-gray-600 border-gray-200 hover:bg-gray-50'
                                }`}
                            title={param.status === 'Partial' ? `Available in ${param.completeness} datasets` : 'Common Parameter'}
                        >
                            {param.label}
                            {param.status === 'Partial' && (
                                <AlertTriangle className={`w-3 h-3 ${activeChartParam?.key === param.key ? 'text-white' : 'text-amber-500'}`} />
                            )}
                        </button>
                    ))}
                </div>

                <div className="flex gap-2">
                    {['Mean', 'Max', 'Min'].map(mode => (
                        <button
                            key={mode}
                            onClick={() => setMetricMode(mode)}
                            className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${metricMode === mode
                                ? 'bg-white text-[#0078A6] shadow-sm'
                                : 'text-gray-500 hover:text-[#00324D]'
                                }`}
                        >
                            {mode}
                        </button>
                    ))}
                </div>
            </header>

            <div className="flex-1 flex overflow-hidden">

                <div className="w-[30%] border-r border-[#E2EEF2] relative bg-gray-100 hidden md:block">
                    <div className="absolute top-4 left-4 z-10 bg-white/90 backdrop-blur px-3 py-1.5 rounded-lg border border-[#E2EEF2] shadow-sm flex items-center gap-2">
                        <MapIcon className="w-3.5 h-3.5 text-[#0078A6]" />
                        <span className="text-xs font-bold text-[#00324D]">Spatial Context</span>
                    </div>
                    <div className="w-full h-full">
                        <ComparisonMap datasets={liveData} activeParam={activeChartParam} />
                    </div>
                </div>

                <div className="flex-1 flex flex-col bg-white w-full md:w-[70%] overflow-y-auto">

                    {(!hasCommonParams && availableParams.length > 0) && (
                        <div className="bg-red-50 border-b border-red-100 px-6 py-4 flex items-start gap-3">
                            <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                            <div>
                                <h3 className="text-sm font-bold text-red-800">Illogical Comparison Detected</h3>
                                <p className="text-xs text-red-600 mt-1">
                                    You are trying to compare datasets with different parameters (e.g., Temperature vs Salinity).
                                    For meaningful results, please compare the same parameter across different locations.
                                </p>
                            </div>
                        </div>
                    )}

                    {activeChartParam && activeChartParam.status === 'Partial' && (
                        <div className="bg-amber-50 border-b border-amber-100 px-6 py-2 flex items-center gap-2 text-xs text-amber-800">
                            <AlertTriangle className="w-4 h-4 text-amber-500" />
                            <span>
                                <strong>Note:</strong> Some datasets are excluded because they lack <strong>{activeChartParam.label}</strong> data.
                            </span>
                        </div>
                    )}

                    <section className="p-6 border-b border-[#E2EEF2]">
                        <div className="flex items-center gap-2 mb-4">
                            <BarChart2 className="w-5 h-5 text-[#0078A6]" />
                            <h2 className="text-lg font-bold text-[#00324D]">Regional Comparison</h2>
                        </div>
                        <div className="grid grid-cols-1 gap-6">
                            <div className="bg-white rounded-2xl border border-[#E2EEF2] shadow-sm overflow-hidden">
                                <DiffTable data={diffTableData} datasets={liveData} />
                            </div>
                            <div className="bg-white rounded-2xl border border-[#E2EEF2] shadow-sm p-4 h-[500px] flex flex-col">
                                <h3 className="text-sm font-semibold text-gray-600 mb-2 shrink-0">Distribution Analysis</h3>
                                <div className="flex-1 min-h-0">
                                    <DistributionChart data={liveData} activeParam={activeChartParam} />
                                </div>
                            </div>
                        </div>
                    </section>

                    {hasDepth && (
                        <section className="p-6 border-b border-[#E2EEF2]">
                            <div className="flex items-center gap-2 mb-4">
                                <Layers className="w-5 h-5 text-[#0078A6]" />
                                <h2 className="text-lg font-bold text-[#00324D]">Depth Analysis</h2>
                            </div>
                            <div className="grid grid-cols-1 gap-6">
                                <div className="bg-white rounded-2xl border border-[#E2EEF2] shadow-sm p-4">
                                    <h3 className="text-sm font-semibold text-gray-600 mb-2">Vertical Profiles</h3>
                                    <OverlayChart data={liveData} activeParam={activeChartParam} />
                                </div>
                                <div className="bg-white rounded-2xl border border-[#E2EEF2] shadow-sm p-4">
                                    <h3 className="text-sm font-semibold text-gray-600 mb-2">Anomaly View</h3>
                                    <DeltaChart datasets={liveData} activeParam={activeChartParam} interpolateToGrid={interpolateToGrid} />
                                </div>
                            </div>
                        </section>
                    )}

                    {hasTime && (
                        <section className="p-6">
                            <div className="flex items-center gap-2 mb-4">
                                <Clock className="w-5 h-5 text-[#0078A6]" />
                                <h2 className="text-lg font-bold text-[#00324D]">Temporal Analysis</h2>
                            </div>
                            <div className="bg-white rounded-2xl border border-[#E2EEF2] shadow-sm p-4 h-[400px]">
                                <h3 className="text-sm font-semibold text-gray-600 mb-2">Time Series Trends</h3>
                                <TimeSeriesChart data={liveData} activeParam={activeChartParam} />
                            </div>
                        </section>
                    )}

                    {hasTime && (
                        <section className="p-6 border-t border-[#E2EEF2]">
                            <div className="flex items-center gap-2 mb-4">
                                <Activity className="w-5 h-5 text-[#0078A6]" />
                                <h2 className="text-lg font-bold text-[#00324D]">Seasonality Analysis</h2>
                            </div>
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                <div className="bg-white rounded-2xl border border-[#E2EEF2] shadow-sm p-4 h-[400px]">
                                    <h3 className="text-sm font-semibold text-gray-600 mb-2">Monthly Trends (Radar)</h3>
                                    <SeasonalityChart data={liveData} activeParam={activeChartParam} />
                                </div>
                                <div className="bg-white rounded-2xl border border-[#E2EEF2] shadow-sm p-4 h-[400px] overflow-hidden">
                                    <h3 className="text-sm font-semibold text-gray-600 mb-2">Monthly Statistics</h3>
                                    <MonthlyStatsTable data={liveData} activeParam={activeChartParam} />
                                </div>
                            </div>
                        </section>
                    )}

                 
                    <section className="p-6 border-t border-[#E2EEF2]">
                        <div className="flex items-center gap-2 mb-4">
                            <TrendingUp className="w-5 h-5 text-[#0078A6]" />
                            <h2 className="text-lg font-bold text-[#00324D]">Spatial Correlation</h2>
                        </div>
                        <div className="bg-white rounded-2xl border border-[#E2EEF2] shadow-sm p-4 h-[400px]">
                            <h3 className="text-sm font-semibold text-gray-600 mb-2">Correlation vs Latitude</h3>
                            <CorrelationChart data={liveData} activeParam={activeChartParam} />
                        </div>
                    </section>

                    <ComparisonRawData
                        diffData={diffTableData}
                        datasets={liveData}
                        activeParam={activeChartParam}
                    />

                </div>
            </div>
        </div>
    );
};

export default ComparisonAnalytics;
