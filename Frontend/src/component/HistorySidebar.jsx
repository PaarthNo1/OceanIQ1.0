import React, { useState, useEffect } from 'react';
import { Clock, MessageSquare, Plus, PanelLeftClose, Search, Trash2, Save, FolderOpen, Edit2, Check, X, Scale } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { restoreQuery, startNewSession, saveSession, fetchSavedSessions, loadSavedSession, renameSession, deleteSession, addToCompare, removeFromCompare, clearComparison } from '../Redux/slices/oceanSlice';
import axios_client from '../utils/axios';
import SaveSessionModal from './SaveSessionModal';
import AddToComparisonModal from './AddToComparisonModal';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router';

const HistorySidebar = ({ isOpen, toggleSidebar }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const { querySessions, activeQueryId, savedSessions, currentSessionId, currentSessionName, comparisonDatasets } = useSelector((state) => state.ocean);
    const [isSaveModalOpen, setIsSaveModalOpen] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [viewMode, setViewMode] = useState('recent'); 

    const [editingSessionId, setEditingSessionId] = useState(null);
    const [renameValue, setRenameValue] = useState('');

    const [comparisonModalItem, setComparisonModalItem] = useState(null);

    useEffect(() => {
        if (viewMode === 'saved') {
            dispatch(fetchSavedSessions());
        }
    }, [viewMode, dispatch]);

    const handleHistoryClick = (id) => {
        dispatch(restoreQuery(id));
    };

    const handleSavedSessionClick = (id) => {
        if (editingSessionId === id) return; 
        dispatch(loadSavedSession(id));
    };

    const handleNewChat = () => {
        dispatch(startNewSession());
    };

    const handleSaveSession = (name, saveAsCopy = false) => {
        const sessionIdToUse = saveAsCopy ? null : currentSessionId;

        setIsSaving(true);
        dispatch(saveSession({ sessionName: name, sessionId: sessionIdToUse }))
            .unwrap()
            .then(() => {
                toast.success(sessionIdToUse ? "Workspace updated!" : "Workspace saved!");
                setIsSaveModalOpen(false);
                dispatch(fetchSavedSessions()); 
            })
            .catch((err) => {
                console.error(err);
                toast.error(typeof err === 'string' ? err : "Failed to save workspace");
            })
            .finally(() => {
                setIsSaving(false);
            });
    };

    const handleDeleteSession = (e, id) => {
        e.stopPropagation();
        if (window.confirm("Are you sure you want to delete this workspace?")) {
            dispatch(deleteSession(id))
                .unwrap()
                .then(() => toast.success("Workspace deleted"))
                .catch(() => toast.error("Failed to delete workspace"));
        }
    };

    const startRenaming = (e, session) => {
        e.stopPropagation();
        setEditingSessionId(session._id);
        setRenameValue(session.sessionName);
    };

    const cancelRenaming = (e) => {
        e?.stopPropagation();
        setEditingSessionId(null);
        setRenameValue('');
    };

    const saveRename = (e, id) => {
        e.stopPropagation();
        if (!renameValue.trim()) return;

        dispatch(renameSession({ sessionId: id, newName: renameValue }))
            .unwrap()
            .then(() => {
                toast.success("Workspace renamed");
                setEditingSessionId(null);
            })
            .catch(() => toast.error("Failed to rename workspace"));
    };

    const handleToggleCompare = (e, item) => {
        e.stopPropagation();
        const existing = comparisonDatasets.find(d => d.id === (item._id || item.id));

        if (existing) {
            dispatch(removeFromCompare(existing.id));
            toast.success("Removed from comparison workspace");
        } else {
            setComparisonModalItem(item);
        }
    };

    const confirmAddToCompare = (data) => {
        let searchParams = { ...(data.searchParams || {}) };

        if (!searchParams.lat && searchParams.p1) searchParams.lat = searchParams.p1;
        if (!searchParams.lon && searchParams.p2) searchParams.lon = searchParams.p2;

        if (!searchParams.lat || !searchParams.lon) {
            searchParams.lat = searchParams.lat || 5;
            searchParams.lon = searchParams.lon || 75;
        }

        const payload = {
            id: data._id || data.id, 
            label: data.label,
            color: data.color,
            searchParams: searchParams, 
            queryText: data.query || data.sessionName
        };
        dispatch(addToCompare(payload));
        toast.success("Added to comparison workspace");
    };

    const handleCreateComparison = async () => {
        if (comparisonDatasets.length === 0) return;

        const title = `Comparison ${new Date().toLocaleDateString()}`;

        try {
            await axios_client.post('/comparison', {
                title,
                datasets: comparisonDatasets
            }, { withCredentials: true });

            toast.success("Comparison saved! Go to Comparison Workspace to view it.");
            dispatch(clearComparison());
        } catch (err) {
            console.error(err);
            toast.error("Failed to save comparison");
        }
    };

    const groupSessionsByDate = (sessions) => {
        const groups = {
            'Today': [],
            'Yesterday': [],
            'Previous 7 Days': [],
            'Older': []
        };

        const now = new Date();
        const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
        const yesterday = new Date(today);
        yesterday.setDate(yesterday.getDate() - 1);
        const lastWeek = new Date(today);
        lastWeek.setDate(lastWeek.getDate() - 7);

        sessions.forEach(session => {
            const date = new Date(session.timestamp);
            const sessionDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

            if (sessionDate.getTime() === today.getTime()) {
                groups['Today'].push(session);
            } else if (sessionDate.getTime() === yesterday.getTime()) {
                groups['Yesterday'].push(session);
            } else if (sessionDate > lastWeek) {
                groups['Previous 7 Days'].push(session);
            } else {
                groups['Older'].push(session);
            }
        });

        return groups;
    };

    const groupedSessions = viewMode === 'saved' ? groupSessionsByDate(savedSessions) : {};

    return (
        <>
            
            {isOpen && (
                <div
                    className="fixed inset-0 bg-black/20 backdrop-blur-sm z-30 lg:hidden"
                    onClick={toggleSidebar}
                />
            )}

            <div
                className={`
                    fixed lg:static inset-y-0 left-0 z-40
                    bg-white border-r border-gray-200 shadow-xl lg:shadow-none
                    transition-all duration-300 ease-in-out
                    flex flex-col
                    ${isOpen ? 'w-[280px] translate-x-0' : 'w-0 -translate-x-full lg:w-0 lg:translate-x-0 overflow-hidden'}
                `}
            >
                
                <div className="p-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-white">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2 whitespace-nowrap">
                            {viewMode === 'recent' ? (
                                <>
                                    <Search className="w-5 h-5 text-[#3C808B]" />
                                    Recent Searches
                                </>
                            ) : (
                                <>
                                    <FolderOpen className="w-5 h-5 text-[#3C808B]" />
                                    Saved Workspaces
                                </>
                            )}
                        </h2>
                        <div className="flex items-center gap-2">
                            <button
                                onClick={toggleSidebar}
                                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors lg:block hidden"
                                title="Close Sidebar"
                            >
                                <PanelLeftClose className="w-5 h-5" />
                            </button>
                            
                            <button
                                onClick={toggleSidebar}
                                className="p-1.5 text-gray-500 hover:bg-gray-100 rounded-lg transition-colors lg:hidden block"
                            >
                                <PanelLeftClose className="w-5 h-5" />
                            </button>
                        </div>
                    </div>

                    <div className="flex p-1 bg-gray-100 rounded-lg">
                        <button
                            onClick={() => setViewMode('recent')}
                            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${viewMode === 'recent'
                                ? 'bg-white text-[#3C808B] shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Recent
                        </button>
                        <button
                            onClick={() => setViewMode('saved')}
                            className={`flex-1 py-1.5 text-sm font-medium rounded-md transition-all ${viewMode === 'saved'
                                ? 'bg-white text-[#3C808B] shadow-sm'
                                : 'text-gray-500 hover:text-gray-700'
                                }`}
                        >
                            Saved
                        </button>
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                    {viewMode === 'recent' ? (
                        querySessions.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">
                                <MessageSquare className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                <p className="text-sm">No recent searches</p>
                            </div>
                        ) : (
                            [...querySessions].reverse().map((item) => (
                                <div
                                    key={item.id}
                                    onClick={() => handleHistoryClick(item.id)}
                                    className={`
                                        group flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 border border-transparent relative
                                        ${activeQueryId === item.id
                                            ? 'bg-[#3C808B]/10 border-[#3C808B]/20 shadow-sm'
                                            : 'hover:bg-gray-50 hover:border-gray-100'
                                        }
                                    `}
                                >
                                    <Clock className={`w-4 h-4 mt-1 flex-shrink-0 ${activeQueryId === item.id ? 'text-[#3C808B]' : 'text-gray-400'}`} />
                                    <div className="flex-1 min-w-0">
                                        <p className={`text-sm font-medium truncate ${activeQueryId === item.id ? 'text-[#3C808B]' : 'text-gray-700'}`}>
                                            {item.query}
                                        </p>
                                        <p className="text-xs text-gray-400 mt-1">
                                            {new Date(item.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                        </p>
                                    </div>

                                    <div className="hidden group-hover:flex items-center gap-1 absolute right-2 top-2 bg-white/90 backdrop-blur-sm p-1 rounded-lg shadow-sm">
                                        <button
                                            onClick={(e) => handleToggleCompare(e, item)}
                                            className={`p-1.5 rounded-md transition-colors ${comparisonDatasets.find(d => d.id === item.id)
                                                ? 'text-[#046371] bg-[#DAE6EF]'
                                                : 'text-gray-500 hover:text-[#3C808B] hover:bg-gray-100'
                                                }`}
                                            title="Add to Comparison"
                                        >
                                            <Scale className="w-3.5 h-3.5" />
                                        </button>
                                    </div>
                                </div>
                            ))
                        )
                    ) : (
                        savedSessions.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">
                                <FolderOpen className="w-12 h-12 mx-auto mb-3 opacity-20" />
                                <p className="text-sm">No saved workspaces</p>
                            </div>
                        ) : (
                            Object.entries(groupedSessions).map(([groupName, sessions]) => (
                                sessions.length > 0 && (
                                    <div key={groupName} className="mb-4">
                                        <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2 px-2">
                                            {groupName}
                                        </h3>
                                        {sessions.map((session) => (
                                            <div
                                                key={session._id}
                                                onClick={() => handleSavedSessionClick(session._id)}
                                                className="group flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-all duration-200 border border-transparent hover:bg-gray-50 hover:border-gray-100 relative"
                                            >
                                                <FolderOpen className="w-4 h-4 mt-1 flex-shrink-0 text-[#3C808B]" />

                                                {editingSessionId === session._id ? (
                                                    <div className="flex-1 flex items-center gap-1" onClick={e => e.stopPropagation()}>
                                                        <input
                                                            type="text"
                                                            value={renameValue}
                                                            onChange={(e) => setRenameValue(e.target.value)}
                                                            className="flex-1 text-sm border border-[#3C808B] rounded px-1 py-0.5 outline-none"
                                                            autoFocus
                                                            onKeyDown={(e) => {
                                                                if (e.key === 'Enter') saveRename(e, session._id);
                                                                if (e.key === 'Escape') cancelRenaming(e);
                                                            }}
                                                        />
                                                        <button onClick={(e) => saveRename(e, session._id)} className="p-1 text-green-600 hover:bg-green-50 rounded"><Check className="w-3 h-3" /></button>
                                                        <button onClick={cancelRenaming} className="p-1 text-red-600 hover:bg-red-50 rounded"><X className="w-3 h-3" /></button>
                                                    </div>
                                                ) : (
                                                    <>
                                                        <div className="flex-1 min-w-0">
                                                            <p className="text-sm font-medium text-gray-700 truncate">
                                                                {session.sessionName}
                                                            </p>
                                                            <p className="text-xs text-gray-400 mt-1">
                                                                {session.queryCount || 0} queries
                                                            </p>
                                                        </div>


                                                        <div className="hidden group-hover:flex items-center gap-1 absolute right-2 top-2 bg-white/90 backdrop-blur-sm p-1 rounded-lg shadow-sm">
                                                            <button
                                                                onClick={(e) => handleToggleCompare(e, session)}
                                                                className={`p-1.5 rounded-md transition-colors ${comparisonDatasets.find(d => d.id === session._id)
                                                                    ? 'text-[#046371] bg-[#DAE6EF]'
                                                                    : 'text-gray-500 hover:text-[#3C808B] hover:bg-gray-100'
                                                                    }`}
                                                                title="Add to Comparison"
                                                            >
                                                                <Scale className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={(e) => startRenaming(e, session)}
                                                                className="p-1.5 text-gray-500 hover:text-[#3C808B] hover:bg-gray-100 rounded-md transition-colors"
                                                                title="Rename"
                                                            >
                                                                <Edit2 className="w-3.5 h-3.5" />
                                                            </button>
                                                            <button
                                                                onClick={(e) => handleDeleteSession(e, session._id)}
                                                                className="p-1.5 text-gray-500 hover:text-red-500 hover:bg-red-50 rounded-md transition-colors"
                                                                title="Delete"
                                                            >
                                                                <Trash2 className="w-3.5 h-3.5" />
                                                            </button>
                                                        </div>
                                                    </>
                                                )}
                                            </div>
                                        ))}
                                    </div>
                                )
                            ))
                        )
                    )}
                </div>

                <div className="p-4 border-t border-gray-100 bg-gray-50/50 space-y-2">
                    <button
                        onClick={handleNewChat}
                        className="w-full flex items-center justify-center gap-2 bg-white border border-gray-200 text-gray-700 py-2.5 rounded-xl hover:bg-gray-50 hover:border-[#3C808B]/30 hover:text-[#3C808B] transition-all shadow-sm font-medium text-sm"
                    >
                        <Plus className="w-4 h-4" />
                        New Search
                    </button>
                    {querySessions.length > 0 && (
                        <button
                            onClick={() => setIsSaveModalOpen(true)}
                            className="w-full flex items-center justify-center gap-2 bg-[#3C808B] text-white py-2.5 rounded-xl hover:bg-[#2A5A62] transition-all shadow-sm font-medium text-sm"
                        >
                            <Save className="w-4 h-4" />
                            {currentSessionId ? "Update Saved Workspace" : "Save Workspace"}
                        </button>
                    )}

                    {comparisonDatasets.length > 0 && (
                        <button
                            onClick={handleCreateComparison}
                            className="w-full flex items-center justify-center gap-2 bg-[#046371] text-white py-2.5 rounded-xl hover:bg-[#013D47] transition-all shadow-sm font-medium text-sm animate-in slide-in-from-bottom-2"
                        >
                            <Scale className="w-4 h-4" />
                            Add to Comparison Workspace ({comparisonDatasets.length})
                        </button>
                    )}
                </div>
            </div >

            <SaveSessionModal
                isOpen={isSaveModalOpen}
                onClose={() => setIsSaveModalOpen(false)}
                onSave={handleSaveSession}
                defaultName={(() => {
                    if (currentSessionId && currentSessionName) return currentSessionName;
                    const activeSession = querySessions.find(s => s.id === activeQueryId);
                    if (!activeSession) return '';
                    const date = new Date();
                    return `${activeSession.query} - ${date.toLocaleDateString()} ${date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;
                })()}
                isUpdate={!!currentSessionId}
                isSaving={isSaving}
            />

            <AddToComparisonModal
                isOpen={!!comparisonModalItem}
                onClose={() => setComparisonModalItem(null)}
                data={comparisonModalItem}
                onConfirm={confirmAddToCompare}
            />
        </>
    );
};

export default HistorySidebar;
