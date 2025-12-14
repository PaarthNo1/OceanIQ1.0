import React from 'react';
import { BellOff } from 'lucide-react';
import { motion } from 'framer-motion';

export default function EmptyState({ onCreate }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center justify-center p-16 text-center rounded-3xl bg-white border border-gray-100 shadow-sm"
        >
            <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mb-6">
                <BellOff className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">No Alerts Set</h3>
            <p className="text-gray-500 max-w-md mb-8 leading-relaxed">
                You haven't created any alerts yet. Set up alerts to get notified when specific ocean parameters meet your conditions.
            </p>
            <button
                onClick={onCreate}
                className="px-8 py-3 bg-cyan-600 hover:bg-cyan-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-cyan-600/20 hover:shadow-cyan-600/30 transform hover:-translate-y-0.5"
            >
                Create New Alert
            </button>
        </motion.div>
    );
}
