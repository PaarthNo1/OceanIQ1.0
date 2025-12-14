import React, { useState } from 'react';
import { X, Save } from 'lucide-react';

const SaveSessionModal = ({ isOpen, onClose, onSave, defaultName = '', isUpdate = false, isSaving = false }) => {
    const [sessionName, setSessionName] = useState(defaultName);
    const [saveAsCopy, setSaveAsCopy] = useState(false);

    React.useEffect(() => {
        if (isOpen) {
            setSessionName(defaultName);
            setSaveAsCopy(false);
        }
    }, [isOpen, defaultName]);

    if (!isOpen) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        if (sessionName.trim()) {
            onSave(sessionName, saveAsCopy);
        }
    };

    return (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                <div className="p-6 border-b border-gray-100 flex items-center justify-between">
                    <h3 className="text-xl font-bold text-gray-800">Save Workspace</h3>
                    <button
                        onClick={onClose}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors text-gray-500"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">
                            Session Name
                        </label>
                        <input
                            type="text"
                            value={sessionName}
                            onChange={(e) => setSessionName(e.target.value)}
                            placeholder="e.g., Indian Ocean Salinity Analysis 2024"
                            className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:border-[#3C808B] focus:ring-2 focus:ring-[#3C808B]/20 outline-none transition-all"
                            autoFocus
                            disabled={isSaving}
                        />
                    </div>

                    {isUpdate && (
                        <div className="flex items-center gap-2">
                            <input
                                type="checkbox"
                                id="saveAsCopy"
                                checked={saveAsCopy}
                                onChange={(e) => setSaveAsCopy(e.target.checked)}
                                className="w-4 h-4 text-[#3C808B] border-gray-300 rounded focus:ring-[#3C808B]"
                            />
                            <label htmlFor="saveAsCopy" className="text-sm text-gray-600 select-none cursor-pointer">
                                Save as a new copy (don't overwrite)
                            </label>
                        </div>
                    )}

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 text-gray-600 font-medium hover:bg-gray-50 rounded-xl transition-colors"
                            disabled={isSaving}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={!sessionName.trim() || isSaving}
                            className="flex items-center gap-2 px-5 py-2.5 bg-[#3C808B] text-white font-medium rounded-xl hover:bg-[#2A5A62] transition-colors disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-[#3C808B]/20"
                        >
                            {isSaving ? (
                                <>
                                    <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                    {isUpdate && !saveAsCopy ? "Updating..." : "Saving..."}
                                </>
                            ) : (
                                <>
                                    <Save className="w-4 h-4" />
                                    {isUpdate && !saveAsCopy ? "Update Session" : "Save Session"}
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default SaveSessionModal;
