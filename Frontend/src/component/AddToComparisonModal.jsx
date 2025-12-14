import React, { useState, useEffect } from 'react';
import { X, Check } from 'lucide-react';

const AddToComparisonModal = ({ isOpen, onClose, data, onConfirm }) => {
    const [label, setLabel] = useState('');
    const [selectedColor, setSelectedColor] = useState('#046371');

    const colors = [
        '#046371', 
        '#FF5733',
        '#33FF57',
        '#3357FF', 
        '#FF33F5',
        '#F5FF33', 
        '#33FFF5', 
        '#FF8C33'
    ];

    useEffect(() => {
        if (isOpen && data) {
            const initialLabel = data.sessionName || data.query || 'New Dataset';
            setLabel(initialLabel.substring(0, 30)); 

            const randomColor = colors[Math.floor(Math.random() * colors.length)];
            setSelectedColor(randomColor);
        }
    }, [isOpen, data]);

    if (!isOpen || !data) return null;

    const handleSubmit = (e) => {
        e.preventDefault();
        onConfirm({
            ...data,
            label,
            color: selectedColor
        });
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm">
            <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in duration-200">
                
                <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50">
                    <h3 className="text-lg font-bold text-[#013D47]">Add to Comparison Workspace</h3>
                    <button
                        onClick={onClose}
                        className="p-1 text-gray-400 hover:text-gray-600 hover:bg-gray-200 rounded-full transition-colors"
                    >
                        <X className="w-5 h-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="p-6 space-y-4">
                    
                    <div className="bg-[#DAE6EF]/30 p-3 rounded-xl border border-[#DAE6EF]">
                        <p className="text-xs font-semibold text-[#046371] uppercase tracking-wider mb-1">Source Data</p>
                        <p className="text-sm text-[#013D47] font-medium truncate">{data.query || data.sessionName}</p>
                        <p className="text-xs text-gray-500 mt-1">
                            {new Date(data.timestamp).toLocaleString()}
                        </p>
                    </div>

                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Dataset Label</label>
                        <input
                            type="text"
                            value={label}
                            onChange={(e) => setLabel(e.target.value)}
                            className="w-full px-3 py-2 border border-gray-300 rounded-xl focus:outline-none focus:border-[#046371] focus:ring-1 focus:ring-[#046371] transition-all"
                            placeholder="e.g., Monsoon 2023"
                            required
                            maxLength={50}
                        />
                        <p className="text-xs text-gray-400 mt-1 text-right">{label.length}/50</p>
                    </div>

                    
                    <div>
                        <label className="block text-sm font-medium text-gray-700 mb-2">Chart Color</label>
                        <div className="flex flex-wrap gap-3">
                            {colors.map((color) => (
                                <button
                                    key={color}
                                    type="button"
                                    onClick={() => setSelectedColor(color)}
                                    className={`w-8 h-8 rounded-full transition-all relative ${selectedColor === color ? 'ring-2 ring-offset-2 ring-[#046371] scale-110' : 'hover:scale-110'}`}
                                    style={{ backgroundColor: color }}
                                >
                                    {selectedColor === color && (
                                        <Check className="w-4 h-4 text-white absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div className="pt-4 flex gap-3">
                        <button
                            type="button"
                            onClick={onClose}
                            className="flex-1 px-4 py-2 text-gray-600 bg-gray-100 hover:bg-gray-200 rounded-xl font-medium transition-colors"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            className="flex-1 px-4 py-2 text-white bg-[#046371] hover:bg-[#013D47] rounded-xl font-medium transition-colors shadow-sm"
                        >
                            Add to Workspace
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddToComparisonModal;
