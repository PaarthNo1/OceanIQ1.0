import React from 'react';
import { Bell, MapPin, Calendar, Activity, Edit2, Power } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AlertCard({ alert, onClick, onEdit, onToggleActive }) {
    return (
        <motion.div
            whileHover={{ y: -4 }}
            whileTap={{ scale: 0.98 }}
            onClick={() => onClick(alert)}
            className="cursor-pointer group relative overflow-hidden rounded-2xl bg-white border border-gray-100 p-6 hover:shadow-xl hover:shadow-cyan-900/5 transition-all duration-300"
        >
            <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Activity size={80} className="text-cyan-600" />
            </div>

            <div className="relative z-10">
                <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                        <div className="p-2.5 rounded-xl bg-cyan-50 text-cyan-600 group-hover:bg-cyan-600 group-hover:text-white transition-colors duration-300">
                            <Bell size={20} />
                        </div>
                        <div>
                            <h3 className="font-bold text-gray-900 text-lg leading-tight mb-1">{alert.title}</h3>
                            <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-cyan-50 text-cyan-700 border border-cyan-100">
                                {alert.parameter}
                            </span>
                        </div>
                    </div>
                    <div className={`w-2.5 h-2.5 rounded-full ${alert.active ? 'bg-green-500 shadow-[0_0_8px_rgba(34,197,94,0.4)]' : 'bg-gray-300'}`} />
                </div>

                <div className="space-y-2.5 pt-2">
                    <div className="flex items-center gap-2.5 text-sm text-gray-600">
                        <Activity size={16} className="text-gray-400" />
                        <span className="font-medium">Condition: <span className="text-gray-900">{alert.condition} {alert.threshold}</span></span>
                    </div>

                    <div className="flex items-center gap-2.5 text-sm text-gray-600">
                        <MapPin size={16} className="text-gray-400" />
                        <span>{Number(alert.lat).toFixed(2)}°N, {Number(alert.lon).toFixed(2)}°E</span>
                    </div>

                    {alert.startDate && (
                        <div className="flex items-center gap-2.5 text-sm text-gray-600">
                            <Calendar size={16} className="text-gray-400" />
                            <span>{new Date(alert.startDate).toLocaleDateString()}</span>
                        </div>
                    )}
                </div>

                <div className="flex gap-2 mt-4 pt-4 border-t border-gray-100">
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onEdit(alert);
                        }}
                        className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-[#3C808B]/10 hover:bg-[#3C808B]/20 text-[#3C808B] rounded-lg text-sm font-medium transition-colors"
                    >
                        <Edit2 size={14} />
                        Edit
                    </button>
                    <button
                        onClick={(e) => {
                            e.stopPropagation();
                            onToggleActive(alert.id);
                        }}
                        className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${alert.active
                                ? 'bg-red-50 hover:bg-red-100 text-red-600'
                                : 'bg-green-50 hover:bg-green-100 text-green-600'
                            }`}
                    >
                        <Power size={14} />
                        {alert.active ? 'Deactivate' : 'Activate'}
                    </button>
                </div>
            </div>
        </motion.div>
    );
}
