import React from 'react';
import { X, Bell, Calendar, Mail, Activity, Trash2, MapPin } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AlertDetailsModal({ alert, onClose, onDelete }) {
    const history = [
        { id: 1, date: '2024-03-15 14:30', value: 28.5, status: 'Triggered' },
        { id: 2, date: '2024-03-14 09:15', value: 29.1, status: 'Triggered' },
        { id: 3, date: '2024-03-13 18:45', value: 28.8, status: 'Triggered' },
    ];

    return (
        <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="bg-white rounded-2xl w-full max-w-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
        >
            <div className="p-6 border-b border-gray-100 flex justify-between items-start bg-gray-50/50">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">{alert.title}</h2>
                    <div className="flex flex-wrap items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-50 text-cyan-700 font-medium border border-cyan-100">
                            <Activity size={14} />
                            {alert.parameter} {alert.condition} {alert.threshold}
                        </span>
                        <span className="flex items-center gap-1.5">
                            <Calendar size={14} />
                            Created: {new Date(alert.startDate).toLocaleDateString()}
                        </span>
                    </div>
                </div>
                <div className="flex items-center gap-2">
                    <button
                        onClick={() => onDelete(alert.id)}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Delete Alert"
                    >
                        <Trash2 size={20} />
                    </button>
                    <button
                        onClick={onClose}
                        className="p-2 text-gray-400 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
                    >
                        <X size={20} />
                    </button>
                </div>
            </div>

            <div className="p-8 overflow-y-auto custom-scrollbar">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                        <div className="text-gray-500 text-sm font-medium mb-1">Total Triggers</div>
                        <div className="text-3xl font-bold text-gray-900">24</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                        <div className="text-gray-500 text-sm font-medium mb-1">Emails Sent</div>
                        <div className="text-3xl font-bold text-gray-900">18</div>
                    </div>
                    <div className="bg-gray-50 rounded-xl p-5 border border-gray-100">
                        <div className="text-gray-500 text-sm font-medium mb-1">Last Triggered</div>
                        <div className="text-3xl font-bold text-gray-900">2h ago</div>
                    </div>
                </div>

                <h3 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
                    <Bell size={20} className="text-cyan-600" />
                    Trigger History
                </h3>

                <div className="space-y-3">
                    {history.map((item) => (
                        <div key={item.id} className="flex items-center justify-between p-4 rounded-xl bg-white border border-gray-100 hover:border-cyan-200 hover:shadow-sm transition-all">
                            <div className="flex items-center gap-4">
                                <div className="p-2.5 rounded-full bg-red-50 text-red-500">
                                    <Activity size={18} />
                                </div>
                                <div>
                                    <div className="text-gray-900 font-semibold">Threshold Exceeded</div>
                                    <div className="text-sm text-gray-500">{item.date}</div>
                                </div>
                            </div>
                            <div className="text-right">
                                <div className="text-cyan-600 font-mono font-bold text-lg">{item.value}</div>
                                <div className="flex items-center gap-1 text-xs text-gray-400 mt-1 justify-end">
                                    <Mail size={12} />
                                    Email Sent
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </motion.div>
    );
}
