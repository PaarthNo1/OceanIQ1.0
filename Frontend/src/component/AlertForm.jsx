import React from 'react';
import { useForm } from 'react-hook-form';
import { X, Save, MapPin, Activity, Calendar } from 'lucide-react';
import { motion } from 'framer-motion';

export default function AlertForm({ onSubmit, onCancel, initialData }) {
    const { register, handleSubmit, formState: { errors } } = useForm({
        defaultValues: initialData || {
            title: '',
            lat: '',
            lon: '',
            parameter: 'Temperature',
            condition: '>',
            threshold: '',
            startDate: '',
            endDate: ''
        }
    });

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="bg-white rounded-2xl w-full max-w-3xl shadow-xl overflow-hidden border border-gray-100"
        >
            <div className="bg-gradient-to-r from-cyan-600 to-blue-600 p-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 p-4 opacity-10">
                    <Activity size={120} />
                </div>
                <div className="relative z-10">
                    <h2 className="text-2xl font-bold text-white mb-1">
                        {initialData ? 'Edit Alert' : 'Create New Alert'}
                    </h2>
                    <p className="text-cyan-100 text-sm">Configure your ocean parameter monitoring rules.</p>
                </div>
                <button
                    onClick={onCancel}
                    className="absolute top-4 right-4 text-white/70 hover:text-white hover:bg-white/10 p-2 rounded-lg transition-colors"
                >
                    <X size={20} />
                </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)} className="p-8">
                <div className="space-y-8">
                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Activity size={16} className="text-cyan-600" />
                            Alert Details
                        </h3>
                        <div className="grid grid-cols-1 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Alert Title</label>
                                <input
                                    {...register('title', { required: 'Title is required' })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none transition-all"
                                    placeholder="e.g., High Temperature Warning in Indian Ocean"
                                />
                                {errors.title && <span className="text-red-500 text-xs mt-1 font-medium">{errors.title.message}</span>}
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <MapPin size={16} className="text-cyan-600" />
                            Location Coordinates
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Latitude</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        step="any"
                                        {...register('lat', { required: 'Required', min: -90, max: 90 })}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none transition-all"
                                        placeholder="-90 to 90"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">°N</span>
                                </div>
                                {errors.lat && <span className="text-red-500 text-xs mt-1 font-medium">{errors.lat.message}</span>}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Longitude</label>
                                <div className="relative">
                                    <input
                                        type="number"
                                        step="any"
                                        {...register('lon', { required: 'Required', min: -180, max: 180 })}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none transition-all"
                                        placeholder="-180 to 180"
                                    />
                                    <span className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-medium">°E</span>
                                </div>
                                {errors.lon && <span className="text-red-500 text-xs mt-1 font-medium">{errors.lon.message}</span>}
                            </div>
                        </div>
                    </div>

                    <div className="p-6 bg-gray-50 rounded-xl border border-gray-100">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Parameter</label>
                                <select
                                    {...register('parameter')}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none transition-all cursor-pointer"
                                >
                                    <option value="Temperature">Temperature</option>
                                    <option value="Salinity">Salinity</option>
                                    <option value="PH">PH Level</option>
                                    <option value="Oxygen">Dissolved Oxygen</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Condition</label>
                                <select
                                    {...register('condition')}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none transition-all cursor-pointer"
                                >
                                    <option value=">">Greater than</option>
                                    <option value="<">Less than</option>
                                    <option value="=">Equal to</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Threshold</label>
                                <input
                                    type="number"
                                    step="any"
                                    {...register('threshold', { required: 'Required' })}
                                    className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none transition-all"
                                    placeholder="Value"
                                />
                            </div>
                        </div>
                    </div>

                    <div>
                        <h3 className="text-sm font-semibold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
                            <Calendar size={16} className="text-cyan-600" />
                            Duration
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">Start Date</label>
                                <input
                                    type="date"
                                    {...register('startDate', { required: 'Required' })}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none transition-all"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1.5">End Date (Optional)</label>
                                <input
                                    type="date"
                                    {...register('endDate')}
                                    className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2.5 text-gray-900 focus:bg-white focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 focus:outline-none transition-all"
                                />
                            </div>
                        </div>
                    </div>
                </div>

                <div className="flex justify-end gap-4 pt-8 mt-8 border-t border-gray-100">
                    <button
                        type="button"
                        onClick={onCancel}
                        className="px-6 py-2.5 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-xl font-medium transition-colors"
                    >
                        Cancel
                    </button>
                    <button
                        type="submit"
                        className="flex items-center gap-2 px-8 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-700 hover:to-blue-700 text-white rounded-xl font-semibold transition-all shadow-lg shadow-cyan-600/20 hover:shadow-cyan-600/30 transform hover:-translate-y-0.5"
                    >
                        <Save size={18} />
                        Save Alert
                    </button>
                </div>
            </form>
        </motion.div>
    );
}
