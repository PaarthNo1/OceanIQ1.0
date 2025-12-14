import React from 'react';
import { useNavigate } from 'react-router';
import { Layers } from 'lucide-react';

const AddDatasetCard = () => {
    const navigate = useNavigate();

    return (
        <div
            onClick={() => navigate('/search')}
            className="bg-white border-2 border-dashed border-[#6DB3C3] rounded-2xl p-8 flex flex-col items-center justify-center min-h-[400px] cursor-pointer hover:border-[#046371] hover:bg-[#DAE6EF]/20 transition-all duration-300 group"
        >
            <div className="w-16 h-16 rounded-full bg-[#DAE6EF] flex items-center justify-center mb-4 group-hover:bg-[#6DB3C3]/30 transition-colors">
                <Layers className="w-8 h-8 text-[#046371]" />
            </div>
            <h3 className="text-lg font-semibold text-[#013D47] mb-2">
                Add dataset to comparison
            </h3>
            <p className="text-sm text-gray-500 text-center">
                Pick from existing OceanIQ datasets or create a new query
            </p>
        </div>
    );
};

export default AddDatasetCard;
