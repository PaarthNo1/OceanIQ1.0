import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router';
import axios_client from '../utils/axios';
import {
     Calendar, Layers,  Search, ArrowRight,
    Check, Plus, Filter, MoreHorizontal, X, ChevronDown, Trash2, Edit, AlertTriangle
} from 'lucide-react';
import toast from 'react-hot-toast';
import OceanLogo from '../Assets/Oceanlogo2.svg';
import WaveLoader from "../component/WaveLoader"
const ComparisonDashboard = () => {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(true);
    const [savedComparisons, setSavedComparisons] = useState([]);
    const [selectedComparisonIds, setSelectedComparisonIds] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCreating, setIsCreating] = useState(false);

    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
    const [comparisonToDelete, setComparisonToDelete] = useState(null);

    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [editingComparison, setEditingComparison] = useState(null);
    const [editTitle, setEditTitle] = useState("");

    const [filterParam, setFilterParam] = useState("All parameters");
    const [filterDate, setFilterDate] = useState("Last 30 days");
    const [showParamDropdown, setShowParamDropdown] = useState(false);
    const [showDateDropdown, setShowDateDropdown] = useState(false);

    const [openDropdownId, setOpenDropdownId] = useState(null);

    // Form State
    const [formData, setFormData] = useState({
        title: "",
        label: "",
        color: "#0078A6",
        queryText: "",
        lat: "",
        lon: "",
        p0: "",
        p1: "",
        p2: ""
    });

    const [currentStep, setCurrentStep] = useState(0);

    const loadingSteps = [
        { label: "Authenticating user session...", duration: 2000 },
        { label: "Fetching saved comparisons...", duration: 3000 },
        { label: "Syncing with cloud storage...", duration: 2500 },
        { label: "Preparing visualization previews...", duration: 2000 }
    ];

    useEffect(() => {
        const fetchData = async () => {
            try {
                const res = await axios_client.get('/comparison', { withCredentials: true });
                setSavedComparisons(res.data);
            } catch (error) {
                console.error("Failed to fetch comparisons", error);
                toast.error("Failed to load comparisons");
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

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

    useEffect(() => {
        const handleClickOutside = () => {
            if (openDropdownId) {
                setOpenDropdownId(null);
            }
        };

        document.addEventListener('click', handleClickOutside);
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, [openDropdownId]);

    const toggleSelection = (id) => {
        setSelectedComparisonIds(prev => {
            if (prev.includes(id)) {
                return prev.filter(i => i !== id);
            } else {
                const clickedComp = savedComparisons.find(c => c._id === id);
                const currentDatasetCount = prev.reduce((sum, compId) => {
                    const comp = savedComparisons.find(c => c._id === compId);
                    return sum + (comp?.datasets?.length || 0);
                }, 0);

                const newTotalDatasets = currentDatasetCount + (clickedComp?.datasets?.length || 0);

                if (newTotalDatasets > 3) {
                    toast.error("Maximum 3 datasets allowed for comparison");
                    return prev;
                }

                return [...prev, id];
            }
        });
    };

    const handleCompare = () => {
        const selectedComps = savedComparisons.filter(c => selectedComparisonIds.includes(c._id));

        if (selectedComparisonIds.length === 1) {
            const singleComp = selectedComps[0];
            if (singleComp.datasets.length < 2) {
                toast.error("Select a comparison with at least 2 datasets or select multiple comparisons");
                return;
            }
            navigate('/compare/analytics', { state: singleComp });
            return;
        }

        let mergedDatasets = [];
        selectedComps.forEach(comp => {
            if (comp.datasets) {
                mergedDatasets = [...mergedDatasets, ...comp.datasets];
            }
        });

        const mergedComparison = {
            title: "Merged Comparison",
            datasets: mergedDatasets,
            updatedAt: new Date().toISOString()
        };

        navigate('/compare/analytics', { state: mergedComparison });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCreateComparison = async () => {
        if (!formData.title.trim() || !formData.label.trim()) {
            toast.error("Title and Dataset Label are required");
            return;
        }

        setIsCreating(true);

        try {
            const newComparison = {
                title: formData.title,
                datasets: [{
                    label: formData.label,
                    color: formData.color,
                    queryText: formData.queryText,
                    searchParams: {
                        lat: formData.lat ? Number(formData.lat) : undefined,
                        lon: formData.lon ? Number(formData.lon) : undefined,
                        p0: formData.p0 ? Number(formData.p0) : undefined,
                        p1: formData.p1 ? Number(formData.p1) : undefined,
                        p2: formData.p2 ? Number(formData.p2) : undefined
                    }
                }]
            };

            const res = await axios_client.post('/comparison', newComparison, { withCredentials: true });
            setSavedComparisons([res.data, ...savedComparisons]);
            setIsModalOpen(false);
            setFormData({
                title: "",
                label: "",
                color: "#0078A6",
                queryText: "",
                lat: "",
                lon: "",
                p0: "",
                p1: "",
                p2: ""
            });
            toast.success("Comparison created successfully");
        } catch (error) {
            console.error("Failed to create comparison", error);
            toast.error("Failed to create comparison");
        } finally {
            setIsCreating(false);
        }
    };

    const handleDeleteComparison = async (id, e) => {
        e.stopPropagation();
        setComparisonToDelete(id);
        setDeleteConfirmOpen(true);
        setOpenDropdownId(null);
    };

    const confirmDelete = async () => {
        try {
            await axios_client.delete(`/comparison/${comparisonToDelete}`, { withCredentials: true });
            setSavedComparisons(prev => prev.filter(comp => comp._id !== comparisonToDelete));
            setSelectedComparisonIds(prev => prev.filter(compId => compId !== comparisonToDelete));
            toast.success("Comparison deleted successfully");
        } catch (error) {
            console.error("Failed to delete comparison", error);
            toast.error("Failed to delete comparison");
        }
        setDeleteConfirmOpen(false);
        setComparisonToDelete(null);
    };

    const handleEditComparison = (comp, e) => {
        e.stopPropagation();
        setEditingComparison(comp);
        setEditTitle(comp.title);
        setIsEditModalOpen(true);
        setOpenDropdownId(null);
    };

    const handleUpdateComparison = async () => {
        if (!editTitle.trim()) {
            toast.error("Title is required");
            return;
        }

        try {
            const res = await axios_client.put(`/comparison/${editingComparison._id}`, {
                title: editTitle,
                datasets: editingComparison.datasets
            }, { withCredentials: true });

            setSavedComparisons(prev => prev.map(comp =>
                comp._id === editingComparison._id ? res.data : comp
            ));

            toast.success("Comparison updated successfully");
            setIsEditModalOpen(false);
            setEditingComparison(null);
            setEditTitle("");
        } catch (error) {
            console.error("Failed to update comparison", error);
            toast.error("Failed to update comparison");
        }
    };

    const formatDate = (dateString) => {
        const date = new Date(dateString);
        const day = String(date.getDate()).padStart(2, '0');
        const month = String(date.getMonth() + 1).padStart(2, '0');
        const year = date.getFullYear();
        return `${day}/${month}/${year}`;
    };

    // Filter Logic
    const filteredComparisons = savedComparisons.filter(comp => {
        // Date Filter
        const date = new Date(comp.updatedAt);
        const now = new Date();
        const diffTime = Math.abs(now - date);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        let dateMatch = true;
        if (filterDate === "Last 24 hours") dateMatch = diffDays <= 1;
        else if (filterDate === "Last 7 days") dateMatch = diffDays <= 7;
        else if (filterDate === "Last 30 days") dateMatch = diffDays <= 30;

        // Parameter Filter
        let paramMatch = true;
        if (filterParam !== "All parameters") {
            paramMatch = comp.datasets.some(ds =>
                ds.label.toLowerCase().includes(filterParam.toLowerCase()) ||
                ds.queryText.toLowerCase().includes(filterParam.toLowerCase())
            );
        }

        return dateMatch && paramMatch;
    });

    if (loading) {
        return (
            <div className="min-h-screen bg-[#F4FAFC] flex items-center justify-center font-sans">
                <WaveLoader></WaveLoader>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] flex flex-col font-sans relative">
            <header className="bg-white border-b border-slate-200 px-6 py-5 sticky top-0 z-30">
                <div className="max-w-[1600px] mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-gradient-to-br from-[#0078A6] to-[#00324D] rounded-xl flex items-center justify-center shadow-lg shrink-0">
                                <img src={OceanLogo} alt="OceanIQ" className="w-8 h-8 " />
                            </div>
                            <div>
                                <div className="flex items-center gap-2 mb-1">
                                    <span className="text-xs font-semibold text-[#0078A6] uppercase tracking-wider">OceanIQ Workspace</span>
                                </div>
                                <h1 className="text-2xl font-bold text-[#0F172A] tracking-tight">
                                    Comparison Workshop
                                </h1>
                                <p className="text-sm text-slate-500 mt-1">
                                    Quickly contrast regions, depth ranges, and key metrics across multiple OceanIQ datasets.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3">
                            <button className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-full text-sm font-medium text-slate-600 hover:bg-slate-50 transition-colors shadow-sm">
                                <Layers className="w-4 h-4" />
                                Comparing {selectedComparisonIds.length} datasets
                            </button>

                            <div className="relative">
                                <button
                                    onClick={() => setShowParamDropdown(!showParamDropdown)}
                                    className={`flex items-center gap-2 px-4 py-2 bg-white border rounded-full text-sm font-medium transition-colors shadow-sm ${showParamDropdown ? 'border-[#0078A6] text-[#0078A6]' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                                >
                                    <Filter className="w-4 h-4" />
                                    {filterParam}
                                    <ChevronDown className={`w-3 h-3 transition-transform ${showParamDropdown ? 'rotate-180' : ''}`} />
                                </button>
                                {showParamDropdown && (
                                    <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-50 animate-in fade-in zoom-in-95 duration-200">
                                        {["All parameters", "Salinity", "Temperature", "Oxygen", "Chlorophyll"].map(param => (
                                            <button
                                                key={param}
                                                onClick={() => { setFilterParam(param); setShowParamDropdown(false); }}
                                                className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition-colors ${filterParam === param ? 'text-[#0078A6] font-semibold bg-slate-50' : 'text-slate-600'}`}
                                            >
                                                {param}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            <div className="relative">
                                <button
                                    onClick={() => setShowDateDropdown(!showDateDropdown)}
                                    className={`flex items-center gap-2 px-4 py-2 bg-white border rounded-full text-sm font-medium transition-colors shadow-sm ${showDateDropdown ? 'border-[#0078A6] text-[#0078A6]' : 'border-slate-200 text-slate-600 hover:bg-slate-50'}`}
                                >
                                    <Calendar className="w-4 h-4" />
                                    {filterDate}
                                    <ChevronDown className={`w-3 h-3 transition-transform ${showDateDropdown ? 'rotate-180' : ''}`} />
                                </button>
                                {showDateDropdown && (
                                    <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-xl shadow-xl border border-slate-100 py-1 z-50 animate-in fade-in zoom-in-95 duration-200">
                                        {["Last 24 hours", "Last 7 days", "Last 30 days", "All time"].map(date => (
                                            <button
                                                key={date}
                                                onClick={() => { setFilterDate(date); setShowDateDropdown(false); }}
                                                className={`w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition-colors ${filterDate === date ? 'text-[#0078A6] font-semibold bg-slate-50' : 'text-slate-600'}`}
                                            >
                                                {date}
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {(() => {
                                const selectedComps = savedComparisons.filter(c => selectedComparisonIds.includes(c._id));
                                const canRunAnalysis = selectedComparisonIds.length >= 2 ||
                                    (selectedComparisonIds.length === 1 && selectedComps[0]?.datasets?.length >= 2);

                                return canRunAnalysis && (
                                    <button
                                        onClick={handleCompare}
                                        className="flex items-center gap-2 px-5 py-2 bg-[#0078A6] text-white rounded-full text-sm font-bold hover:bg-[#006085] transition-all shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
                                    >
                                        Run Analysis
                                        <ArrowRight className="w-4 h-4" />
                                    </button>
                                );
                            })()}
                        </div>
                    </div>
                </div>
            </header>

            <div className="bg-white border-b border-slate-200 px-6 py-3 shadow-sm z-20">
                <div className="max-w-[1600px] mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="flex items-center gap-2 text-xs text-slate-500">
                        <span className="font-semibold text-slate-700">Active parameter filter:</span>
                        <span className="text-[#0078A6] font-medium">{filterParam}</span>
                        <span className="text-slate-300">•</span>
                        <span className="font-semibold text-slate-700">Date range:</span>
                        <span className="text-[#0078A6] font-medium">{filterDate}</span>
                    </div>

                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="flex items-center gap-2 px-4 py-2 bg-[#0078A6] text-white rounded-lg text-sm font-bold hover:bg-[#006085] transition-colors shadow-sm"
                    >
                        <Plus className="w-4 h-4" />
                        Create New Comparison
                    </button>
                </div>
            </div>

            <main className="flex-1 px-6 py-8 overflow-y-auto bg-[#F8FAFC]">
                <div className="max-w-[1600px] mx-auto">
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">

                        {filteredComparisons.length > 0 ? (
                            filteredComparisons.map((comp, idx) => {
                                const isSelected = selectedComparisonIds.includes(comp._id);

                                return (
                                    <div
                                        key={comp._id}
                                        onClick={() => toggleSelection(comp._id)}
                                        className={`
                                            group relative bg-white rounded-2xl border transition-all duration-200 cursor-pointer overflow-hidden flex flex-col h-[420px]
                                            ${isSelected
                                                ? 'border-[#0078A6] ring-2 ring-[#0078A6] ring-offset-2 shadow-lg'
                                                : 'border-slate-200 hover:border-[#0078A6] hover:shadow-md'}
                                        `}
                                    >
                                        <div className="p-5 border-b border-slate-100 bg-white sticky top-0 z-10">
                                            <div className="flex justify-between items-start mb-2">
                                                <h3 className="font-bold text-slate-800 text-xl leading-tight line-clamp-2 pr-6">
                                                    {comp.title}
                                                </h3>
                                                <div className="flex items-center gap-1">
                                                    {isSelected && <Check className="w-5 h-5 text-[#0078A6]" />}
                                                    <div className="relative">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setOpenDropdownId(openDropdownId === comp._id ? null : comp._id);
                                                            }}
                                                            className="text-slate-400 hover:text-slate-600"
                                                        >
                                                            <MoreHorizontal className="w-5 h-5" />
                                                        </button>
                                                        {openDropdownId === comp._id && (
                                                            <div className="absolute right-0 mt-2 w-40 bg-white rounded-lg shadow-xl border border-slate-200 py-1 z-50">
                                                                <button
                                                                    onClick={(e) => handleEditComparison(comp, e)}
                                                                    className="w-full text-left px-4 py-2 text-sm hover:bg-slate-50 transition-colors flex items-center gap-2 text-slate-700"
                                                                >
                                                                    <Edit className="w-4 h-4" />
                                                                    Edit
                                                                </button>
                                                                <button
                                                                    onClick={(e) => handleDeleteComparison(comp._id, e)}
                                                                    className="w-full text-left px-4 py-2 text-sm hover:bg-red-50 transition-colors flex items-center gap-2 text-red-600"
                                                                >
                                                                    <Trash2 className="w-4 h-4" />
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2 text-sm text-slate-500 mb-3">
                                                <span>{comp.datasets?.length || 0} Datasets</span>
                                                <span>•</span>
                                                <span>Saved Comparison</span>
                                            </div>

                                            <div className="flex items-center gap-2">
                                                <div className="flex items-center gap-1.5 px-2 py-0.5 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-100">
                                                    <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
                                                    Ready
                                                </div>
                                                <span className="text-xs text-slate-400">
                                                    {new Date(comp.createdAt).getTime() !== new Date(comp.updatedAt).getTime()
                                                        ? `updated ${formatDate(comp.updatedAt)}`
                                                        : `created ${formatDate(comp.createdAt)}`
                                                    }
                                                </span>
                                            </div>
                                        </div>

                                        <div className="flex-1 p-4 overflow-y-auto bg-slate-50/50" style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}>
                                            <div className="space-y-3">
                                                {comp.datasets && comp.datasets.map((ds, i) => (
                                                    <div key={i} className="bg-white border border-slate-200 rounded-xl p-3 shadow-sm hover:shadow-md transition-shadow">
                                                        <div className="flex items-center gap-2 mb-2">
                                                            <div className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: ds.color }}></div>
                                                            <span className="font-semibold text-slate-700 text-sm truncate block flex-1" title={ds.label}>{ds.label}</span>
                                                        </div>

                                                        {ds.queryText && (
                                                            <div className="flex items-start gap-1.5 mb-2 text-slate-500">
                                                                <Search className="w-3 h-3 mt-0.5 shrink-0 text-slate-400" />
                                                                <p className="line-clamp-2 italic text-xs">"{ds.queryText}"</p>
                                                            </div>
                                                        )}

                                                        {ds.searchParams && Object.keys(ds.searchParams).length > 0 && (
                                                            <div className="flex flex-wrap gap-1 mt-1">
                                                                {Object.entries(ds.searchParams).map(([key, val]) => (
                                                                    <span key={key} className="px-1.5 py-0.5 bg-slate-50 border border-slate-100 rounded text-[10px] text-slate-500 font-medium">
                                                                        {key}: {Number(val).toFixed(1)}
                                                                    </span>
                                                                ))}
                                                            </div>
                                                        )}
                                                    </div>
                                                ))}
                                            </div>
                                        </div>

                                        <div className="p-3 border-t border-slate-100 bg-white text-center">
                                            <span className={`text-sm font-semibold transition-colors ${isSelected ? 'text-[#0078A6]' : 'text-slate-400 group-hover:text-[#0078A6]'}`}>
                                                {isSelected ? 'Selected for analysis' : 'Click to select'}
                                            </span>
                                        </div>
                                    </div>
                                );
                            })
                        ) : (
                            <div className="col-span-full flex flex-col items-center justify-center py-20 text-slate-400">
                                <Search className="w-12 h-12 mb-4 opacity-20" />
                                <p className="text-lg font-medium">No comparisons found matching your filters.</p>
                                <button
                                    onClick={() => { setFilterParam("All parameters"); setFilterDate("All time"); }}
                                    className="mt-4 text-[#0078A6] hover:underline text-sm"
                                >
                                    Clear filters
                                </button>
                            </div>
                        )}

                    </div>
                </div>
            </main>

            {isModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg p-6 transform transition-all scale-100 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-[#00324D]">Create New Comparison</h3>
                            <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Comparison Title</label>
                                <input
                                    type="text"
                                    name="title"
                                    value={formData.title}
                                    onChange={handleInputChange}
                                    placeholder="e.g., Arabian Sea vs Bay of Bengal"
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#0078A6] focus:border-[#0078A6] outline-none transition-all"
                                />
                            </div>

                            <div className="border-t border-slate-200 pt-4 mt-2">
                                <h4 className="text-sm font-bold text-slate-800 mb-3">Initial Dataset Details</h4>

                                <div className="grid grid-cols-2 gap-4 mb-4">
                                    <div className="col-span-2">
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Dataset Label</label>
                                        <input
                                            type="text"
                                            name="label"
                                            value={formData.label}
                                            onChange={handleInputChange}
                                            placeholder="e.g., Ocean Salinity Data"
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-1 focus:ring-[#0078A6] outline-none"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Color</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="color"
                                                name="color"
                                                value={formData.color}
                                                onChange={handleInputChange}
                                                className="w-10 h-9 p-0.5 border border-slate-300 rounded cursor-pointer"
                                            />
                                            <span className="text-xs text-slate-500">{formData.color}</span>
                                        </div>
                                    </div>

                                    <div>
                                        <label className="block text-xs font-medium text-slate-600 mb-1">Query Text</label>
                                        <input
                                            type="text"
                                            name="queryText"
                                            value={formData.queryText}
                                            onChange={handleInputChange}
                                            placeholder="e.g., Salinity at 50m depth"
                                            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-1 focus:ring-[#0078A6] outline-none"
                                        />
                                    </div>
                                </div>

                                <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
                                    <h5 className="text-xs font-bold text-slate-700 mb-2">Search Parameters</h5>
                                    <div className="grid grid-cols-3 gap-3">
                                        <div>
                                            <label className="block text-[10px] font-medium text-slate-500 mb-1">Latitude</label>
                                            <input
                                                type="number"
                                                name="lat"
                                                value={formData.lat}
                                                onChange={handleInputChange}
                                                className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-medium text-slate-500 mb-1">Longitude</label>
                                            <input
                                                type="number"
                                                name="lon"
                                                value={formData.lon}
                                                onChange={handleInputChange}
                                                className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-medium text-slate-500 mb-1">P0 (Value)</label>
                                            <input
                                                type="number"
                                                name="p0"
                                                value={formData.p0}
                                                onChange={handleInputChange}
                                                className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-medium text-slate-500 mb-1">P1 (Min Depth)</label>
                                            <input
                                                type="number"
                                                name="p1"
                                                value={formData.p1}
                                                onChange={handleInputChange}
                                                className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-[10px] font-medium text-slate-500 mb-1">P2 (Max Depth)</label>
                                            <input
                                                type="number"
                                                name="p2"
                                                value={formData.p2}
                                                onChange={handleInputChange}
                                                className="w-full px-2 py-1.5 border border-slate-300 rounded text-xs outline-none"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3">
                                <button
                                    onClick={() => setIsModalOpen(false)}
                                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                                    disabled={isCreating}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleCreateComparison}
                                    disabled={isCreating}
                                    className="flex-1 px-4 py-2 bg-[#0078A6] text-white font-bold rounded-lg hover:bg-[#006085] transition-colors shadow-md flex items-center justify-center gap-2"
                                >
                                    {isCreating ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                            Creating...
                                        </>
                                    ) : (
                                        "Create Comparison"
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {deleteConfirmOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md p-6 transform transition-all scale-100">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center">
                                <AlertTriangle className="w-6 h-6 text-red-600" />
                            </div>
                            <div>
                                <h3 className="text-lg font-bold text-slate-900">Delete Comparison?</h3>
                                <p className="text-sm text-slate-500">This action cannot be undone</p>
                            </div>
                        </div>

                        <p className="text-slate-600 mb-6">
                            Are you sure you want to delete this comparison? All datasets and configurations will be permanently removed.
                        </p>

                        <div className="flex gap-3">
                            <button
                                onClick={() => setDeleteConfirmOpen(false)}
                                className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={confirmDelete}
                                className="flex-1 px-4 py-2 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors shadow-md"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {isEditModalOpen && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 backdrop-blur-sm">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl p-6 transform transition-all scale-100 max-h-[90vh] overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h3 className="text-xl font-bold text-[#00324D]">Edit Comparison</h3>
                            <button onClick={() => setIsEditModalOpen(false)} className="text-slate-400 hover:text-slate-600 transition-colors">
                                <X className="w-6 h-6" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-slate-700 mb-1">Comparison Title</label>
                                <input
                                    type="text"
                                    value={editTitle}
                                    onChange={(e) => setEditTitle(e.target.value)}
                                    placeholder="Enter comparison title"
                                    className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-[#0078A6] focus:border-[#0078A6] outline-none transition-all"
                                />
                            </div>

                            <div className="border-t border-slate-200 pt-4">
                                <div className="flex justify-between items-center mb-3">
                                    <h4 className="text-sm font-bold text-slate-800">Datasets ({editingComparison?.datasets?.length || 0})</h4>
                                    <button
                                        onClick={() => {
                                            if (editingComparison.datasets.length >= 3) {
                                                toast.error("Maximum 3 datasets allowed per comparison");
                                                return;
                                            }
                                            const newDataset = {
                                                label: "New Dataset",
                                                color: "#" + Math.floor(Math.random() * 16777215).toString(16),
                                                queryText: "",
                                                searchParams: {}
                                            };
                                            setEditingComparison({
                                                ...editingComparison,
                                                datasets: [...editingComparison.datasets, newDataset]
                                            });
                                        }}
                                        className="text-xs px-3 py-1 bg-[#0078A6] text-white rounded-md hover:bg-[#006085] transition-colors"
                                    >
                                        + Add Dataset
                                    </button>
                                </div>

                                <div className="space-y-3 max-h-96 overflow-y-auto">
                                    {editingComparison?.datasets?.map((dataset, idx) => (
                                        <div key={idx} className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                            <div className="flex justify-between items-start mb-3">
                                                <h5 className="text-sm font-semibold text-slate-700">Dataset {idx + 1}</h5>
                                                <button
                                                    onClick={() => {
                                                        const newDatasets = editingComparison.datasets.filter((_, i) => i !== idx);
                                                        setEditingComparison({
                                                            ...editingComparison,
                                                            datasets: newDatasets
                                                        });
                                                    }}
                                                    className="text-red-500 hover:text-red-700"
                                                >
                                                    <Trash2 className="w-4 h-4" />
                                                </button>
                                            </div>

                                            <div className="grid grid-cols-2 gap-3">
                                                <div className="col-span-2">
                                                    <label className="block text-xs font-medium text-slate-600 mb-1">Label</label>
                                                    <input
                                                        type="text"
                                                        value={dataset.label}
                                                        onChange={(e) => {
                                                            const newDatasets = [...editingComparison.datasets];
                                                            newDatasets[idx].label = e.target.value;
                                                            setEditingComparison({
                                                                ...editingComparison,
                                                                datasets: newDatasets
                                                            });
                                                        }}
                                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-1 focus:ring-[#0078A6] outline-none"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-medium text-slate-600 mb-1">Color</label>
                                                    <input
                                                        type="color"
                                                        value={dataset.color}
                                                        onChange={(e) => {
                                                            const newDatasets = [...editingComparison.datasets];
                                                            newDatasets[idx].color = e.target.value;
                                                            setEditingComparison({
                                                                ...editingComparison,
                                                                datasets: newDatasets
                                                            });
                                                        }}
                                                        className="w-full h-9 p-0.5 border border-slate-300 rounded cursor-pointer"
                                                    />
                                                </div>

                                                <div>
                                                    <label className="block text-xs font-medium text-slate-600 mb-1">Query Text</label>
                                                    <input
                                                        type="text"
                                                        value={dataset.queryText || ""}
                                                        onChange={(e) => {
                                                            const newDatasets = [...editingComparison.datasets];
                                                            newDatasets[idx].queryText = e.target.value;
                                                            setEditingComparison({
                                                                ...editingComparison,
                                                                datasets: newDatasets
                                                            });
                                                        }}
                                                        className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:ring-1 focus:ring-[#0078A6] outline-none"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="pt-4 flex gap-3 border-t border-slate-200">
                                <button
                                    onClick={() => setIsEditModalOpen(false)}
                                    className="flex-1 px-4 py-2 border border-slate-300 text-slate-700 font-medium rounded-lg hover:bg-slate-50 transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleUpdateComparison}
                                    className="flex-1 px-4 py-2 bg-[#0078A6] text-white font-bold rounded-lg hover:bg-[#006085] transition-colors shadow-md"
                                >
                                    Save Changes
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ComparisonDashboard;
