import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router';
import { fetchSavedSessions, loadSavedSession, deleteSession, renameSession } from '../Redux/slices/oceanSlice';
import { Search, FolderOpen, Clock, MoreVertical, Trash2, Edit2, ExternalLink, Database, LayoutGrid, List, Calendar } from 'lucide-react';
import toast from 'react-hot-toast';

const SavedWorkspaces = () => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { savedSessions, status } = useSelector((state) => state.ocean);
    const [searchTerm, setSearchTerm] = useState('');
    const [viewType, setViewType] = useState('grid');
    const [dateFilter, setDateFilter] = useState('all'); 
    const [showCustomDate, setShowCustomDate] = useState(false);
    const [customStartDate, setCustomStartDate] = useState('');
    const [customEndDate, setCustomEndDate] = useState('');
    const [renamingId, setRenamingId] = useState(null);
    const [renameValue, setRenameValue] = useState('');

    useEffect(() => {
        dispatch(fetchSavedSessions());
    }, [dispatch]);

    const filteredSessions = savedSessions.filter(session => {
        const matchesSearch = session.sessionName.toLowerCase().includes(searchTerm.toLowerCase());

        if (!matchesSearch) return false;

        if (dateFilter === 'all') return true;

        const sessionDate = new Date(session.timestamp);
        const now = new Date();
        const diffTime = Math.abs(now - sessionDate);
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

        if (dateFilter === '24h') return diffDays <= 1;
        if (dateFilter === '7d') return diffDays <= 7;
        if (dateFilter === '30d') return diffDays <= 30;

        if (dateFilter === 'custom' && customStartDate && customEndDate) {
            const start = new Date(customStartDate);
            const end = new Date(customEndDate);
            end.setHours(23, 59, 59, 999); 
            return sessionDate >= start && sessionDate <= end;
        }

        return true;
    });

    const handleOpenSession = (id) => {
        dispatch(loadSavedSession(id))
            .unwrap()
            .then(() => {
                navigate('/search');
                toast.success("Workspace loaded successfully");
            })
            .catch(() => toast.error("Failed to load workspace"));
    };

    const [deleteModalOpen, setDeleteModalOpen] = useState(false);
    const [deleteId, setDeleteId] = useState(null);
    const [isDeleting, setIsDeleting] = useState(false);

    const handleDeleteClick = (e, id) => {
        e.stopPropagation();
        setDeleteId(id);
        setDeleteModalOpen(true);
    };

    const confirmDelete = () => {
        if (!deleteId) return;
        setIsDeleting(true);
        dispatch(deleteSession(deleteId))
            .unwrap()
            .then(() => {
                toast.success("Workspace deleted");
                setDeleteModalOpen(false);
                setDeleteId(null);
            })
            .catch(() => toast.error("Failed to delete workspace"))
            .finally(() => setIsDeleting(false));
    };

    const startRenaming = (e, session) => {
        e.stopPropagation();
        setRenamingId(session._id);
        setRenameValue(session.sessionName);
    };

    const saveRename = (e, id) => {
        e.stopPropagation();
        if (!renameValue.trim()) return;

        dispatch(renameSession({ sessionId: id, newName: renameValue }))
            .unwrap()
            .then(() => {
                toast.success("Workspace renamed");
                setRenamingId(null);
            })
            .catch(() => toast.error("Failed to rename workspace"));
    };

    const totalWorkspaces = savedSessions.length;
    const totalQueries = savedSessions.reduce((acc, curr) => acc + (curr.queryCount || 0), 0);

    return (
        <div className="min-h-screen flex flex-col bg-gradient-to-b from-white to-blue-50 text-gray-800 font-sans relative">
            {deleteModalOpen && (
                <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
                    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm overflow-hidden scale-100 animate-in zoom-in-95 duration-200 border border-gray-100">
                        <div className="p-6 text-center">
                            <div className="w-16 h-16 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <Trash2 className="w-8 h-8 text-red-500" />
                            </div>
                            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete Workspace?</h3>
                            <p className="text-gray-500 mb-6 text-sm">
                                Are you sure you want to delete this workspace? This action cannot be undone.
                            </p>
                            <div className="flex gap-3 justify-center">
                                <button
                                    onClick={() => setDeleteModalOpen(false)}
                                    className="px-5 py-2.5 rounded-xl text-gray-700 font-medium hover:bg-gray-100 transition-colors border border-gray-200"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={confirmDelete}
                                    disabled={isDeleting}
                                    className="px-5 py-2.5 rounded-xl bg-red-500 text-white font-medium hover:bg-red-600 shadow-lg shadow-red-500/30 transition-all disabled:opacity-70 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {isDeleting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Deleting...
                                        </>
                                    ) : (
                                        "Delete"
                                    )}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex-1 p-8">
                <div className="max-w-7xl mx-auto mb-12">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div>
                            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-blue-100 to-cyan-100 px-4 py-2 rounded-full mb-3">
                                <span className="text-xl">📂</span>
                                <span className="text-sm font-semibold text-[#004A64]">Your Library</span>
                            </div>
                            <h1 className="text-4xl flex gap-2 font-bold text-[#163F70] mb-2">
                                Saved
                                <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#3C808B] to-[#2a5f68]">Workspaces</span>

                            </h1>
                            <p className="text-gray-600">
                                Manage and organize your saved oceanographic research sessions.
                            </p>
                        </div>

                        <div className="flex gap-4">
                            <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-cyan-50 rounded-lg">
                                        <FolderOpen className="w-5 h-5 text-[#004A64]" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wider">Total Workspaces</p>
                                        <p className="text-xl font-bold text-[#163F70]">{totalWorkspaces}</p>
                                    </div>
                                </div>
                            </div>
                            <div className="bg-white border border-blue-100 rounded-2xl p-4 shadow-sm hover:shadow-md transition-shadow">
                                <div className="flex items-center gap-3">
                                    <div className="p-2 bg-purple-50 rounded-lg">
                                        <Database className="w-5 h-5 text-purple-600" />
                                    </div>
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wider">Total Queries</p>
                                        <p className="text-xl font-bold text-[#163F70]">{totalQueries}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto mb-8">
                    <div className="flex flex-col md:flex-row gap-4 items-center justify-between bg-white border border-blue-100 p-4 rounded-2xl shadow-sm">
                        <div className="relative w-full md:w-96">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                            <input
                                type="text"
                                placeholder="Search workspaces..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-gray-50 border border-gray-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-gray-700 placeholder-gray-400 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 transition-all"
                            />
                        </div>

                        <div className="flex gap-2 items-center">
                            <div className="relative">
                                <select
                                    value={dateFilter}
                                    onChange={(e) => {
                                        setDateFilter(e.target.value);
                                        if (e.target.value === 'custom') {
                                            setShowCustomDate(true);
                                        } else {
                                            setShowCustomDate(false);
                                        }
                                    }}
                                    className="appearance-none bg-gradient-to-r from-[#3C808B]/5 to-cyan-50 border-2 border-[#3C808B]/30 rounded-2xl pl-4 pr-10 py-2.5 text-sm font-semibold text-[#004A64] focus:outline-none focus:border-[#3C808B] focus:ring-2 focus:ring-[#3C808B]/20 transition-all duration-300 cursor-pointer hover:border-[#3C808B]/50 hover:shadow-md shadow-sm min-w-[180px]"
                                >
                                    <option value="all" className="bg-white text-gray-800 py-2">All Time</option>
                                    <option value="24h" className="bg-white text-gray-800 py-2">Last 24 Hours</option>
                                    <option value="7d" className="bg-white text-gray-800 py-2">Last 7 Days</option>
                                    <option value="30d" className="bg-white text-gray-800 py-2">Last 30 Days</option>
                                    <option value="custom" className="bg-white text-gray-800 py-2">Custom Range</option>
                                </select>
                                <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none">
                                    <svg className="w-4 h-4 text-[#3C808B]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                    </svg>
                                </div>
                            </div>

                            {showCustomDate && (
                                <div className="flex items-center gap-2 bg-white border-2 border-[#3C808B]/30 rounded-xl p-2 animate-in slide-in-from-right duration-300">
                                    <Calendar className="w-4 h-4 text-[#3C808B]" />
                                    <input
                                        type="date"
                                        value={customStartDate}
                                        onChange={(e) => setCustomStartDate(e.target.value)}
                                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:border-[#3C808B] focus:ring-1 focus:ring-[#3C808B]/20 text-[#004A64]"
                                        placeholder="Start"
                                    />
                                    <span className="text-gray-400">—</span>
                                    <input
                                        type="date"
                                        value={customEndDate}
                                        onChange={(e) => setCustomEndDate(e.target.value)}
                                        className="text-xs border border-gray-200 rounded-lg px-2 py-1 focus:outline-none focus:border-[#3C808B] focus:ring-1 focus:ring-[#3C808B]/20 text-[#004A64]"
                                        placeholder="End"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex bg-gray-100 rounded-lg p-1 border border-gray-200">
                            <button
                                onClick={() => setViewType('grid')}
                                className={`p-2 rounded-md transition-all ${viewType === 'grid' ? 'bg-white text-[#004A64] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                <LayoutGrid className="w-5 h-5" />
                            </button>
                            <button
                                onClick={() => setViewType('list')}
                                className={`p-2 rounded-md transition-all ${viewType === 'list' ? 'bg-white text-[#004A64] shadow-sm' : 'text-gray-500 hover:text-gray-700'}`}
                            >
                                <List className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="max-w-7xl mx-auto">
                    {filteredSessions.length === 0 ? (
                        <div className="text-center py-20">
                            <div className="w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mx-auto mb-6">
                                <FolderOpen className="w-10 h-10 text-blue-300" />
                            </div>
                            <h3 className="text-xl font-semibold text-[#163F70] mb-2">No workspaces found</h3>
                            <p className="text-gray-500">
                                {searchTerm ? "Try adjusting your search terms" : "Start a new search session and save it to see it here"}
                            </p>
                        </div>
                    ) : (
                        <div className={`
                        ${viewType === 'grid'
                                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                                : 'flex flex-col gap-4'
                            }
                    `}>
                            {filteredSessions.map((session, index) => (
                                <div
                                    key={session._id}
                                    className={`
                                    group relative bg-white border border-blue-100 hover:border-cyan-200
                                    rounded-2xl overflow-visible
                                    transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)
                                    hover:shadow-2xl hover:-translate-y-1
                                    ${viewType === 'list' ? 'flex items-center p-4 gap-6' : 'p-6'}
                                `}
                                >
                                    <div className={`flex justify-between items-start ${viewType === 'list' ? 'flex-1' : 'mb-4'}`}>
                                        <div className="flex items-start gap-4">
                                            <div className={`
                                            p-3 rounded-xl bg-gradient-to-br from-cyan-50 to-blue-50 
                                            border border-blue-100 group-hover:bg-cyan-100 transition-colors
                                        `}>
                                                <FolderOpen className="w-6 h-6 text-[#004A64]" />
                                            </div>

                                            <div className="flex-1 min-w-0">
                                                {renamingId === session._id ? (
                                                    <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                                                        <input
                                                            type="text"
                                                            value={renameValue}
                                                            onChange={(e) => setRenameValue(e.target.value)}
                                                            className="bg-white border border-cyan-500 rounded px-2 py-1 text-sm text-gray-800 outline-none w-full shadow-sm"
                                                            autoFocus
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') saveRename(e, session._id);
                                                                if (e.key === 'Escape') setRenamingId(null);
                                                            }}
                                                        />
                                                    </div>
                                                ) : (
                                                    <div className="relative">
                                                        <h3
                                                            className="text-lg font-bold text-[#163F70] group-hover:text-[#004A64] transition-colors line-clamp-1 pr-4 break-words cursor-default"
                                                        >
                                                            {session.sessionName}
                                                        </h3>
                                                        <div className="absolute left-0 top-full mt-1 invisible group-hover:visible opacity-0 group-hover:opacity-100 transition-all duration-200 z-50">
                                                            <div className="bg-[#013D47] text-white text-sm px-3 py-2 rounded-lg shadow-xl max-w-xs whitespace-normal break-words">
                                                                {session.sessionName}
                                                                <div className="absolute -top-1 left-4 w-2 h-2 bg-[#013D47] transform rotate-45"></div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                )}

                                                <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">

                                                    <span className="flex items-center gap-1.5">
                                                        <Clock className="w-3.5 h-3.5" />
                                                        {new Date(session.timestamp).toLocaleDateString(undefined, {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric',
                                                            hour: '2-digit',
                                                            minute: '2-digit'
                                                        })}
                                                    </span>

                                                    <span className="flex items-center gap-1">
                                                        <Database className="w-3 h-3" />
                                                        {session.queryCount || 0} queries
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className={`
                                    flex items-center gap-2 
                                    ${viewType === 'list' ? '' : 'mt-6 pt-4 border-t border-gray-100 justify-between'}
                                `}>
                                        <button
                                            onClick={() => handleOpenSession(session._id)}
                                            className={`
                                            flex items-center gap-2 px-4 py-2 rounded-lg 
                                            bg-[#004A64]/5 text-[#004A64] hover:bg-[#004A64]/10 
                                            transition-all text-sm font-semibold
                                            ${viewType === 'grid' ? 'flex-1 justify-center' : ''}
                                        `}
                                        >
                                            <ExternalLink className="w-4 h-4" />
                                            Open
                                        </button>

                                        <div className="flex items-center gap-1">
                                            <button
                                                onClick={(e) => startRenaming(e, session)}
                                                className="p-2 text-gray-400 hover:text-[#004A64] hover:bg-gray-100 rounded-lg transition-colors"
                                                title="Rename"
                                            >
                                                <Edit2 className="w-4 h-4" />
                                            </button>
                                            <button
                                                onClick={(e) => handleDeleteClick(e, session._id)}
                                                className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                                                title="Delete"
                                            >
                                                <Trash2 className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            <footer className="mt-16 py-8 border-t bg-gradient-to-b from-white to-blue-50">
                <div className="max-w-7xl mx-auto px-6 text-sm text-slate-500 flex items-center justify-between">
                    <div>© {new Date().getFullYear()} OceanIQ • All rights reserved</div>
                    <div className="flex items-center gap-4">
                        <a className="text-slate-500 hover:text-slate-700">Privacy</a>
                        <a className="text-slate-500 hover:text-slate-700">Terms</a>
                        <a className="text-slate-500 hover:text-slate-700">Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default SavedWorkspaces;
