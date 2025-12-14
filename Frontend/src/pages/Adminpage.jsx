import React from 'react';
import { motion } from 'framer-motion';
import { Users, Newspaper, Database, ArrowRight, Activity, ShieldCheck, Server, LayoutDashboard } from 'lucide-react';
import { Link } from 'react-router';
import adminbg from "../Assets/adminbg.jpg";
import logo from "../Assets/Oceanlogo2.svg";

const Adminpage = () => {
    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                staggerChildren: 0.1
            }
        }
    };

    const itemVariants = {
        hidden: { y: 20, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: "spring",
                stiffness: 100
            }
        }
    };

    const features = [
        {
            title: "News & Updates",
            description: "Manage platform announcements, press releases, and featured stories.",
            icon: <Newspaper className="w-6 h-6 text-cyan-400" />,
            link: "/admin/news",
            stats: "12 Active Posts"
        },
        {
            title: "User Management",
            description: "View user statistics, manage roles, and handle account requests.",
            icon: <Users className="w-6 h-6 text-cyan-400" />,
            link: "/admin/users",
            stats: "1.2k Users"
        },
        {
            title: "Data Management",
            description: "Monitor ARGO float data ingestion, processing status, and API usage.",
            icon: <Database className="w-6 h-6 text-cyan-400" />,
            link: "/admin/data",
            stats: "System Healthy"
        }
    ];

    return (
        <div className="relative min-h-screen w-full overflow-hidden font-sans text-white">
            <div className="fixed inset-0 z-0">
                <img
                    src={adminbg}
                    alt="Admin Background"
                    className="w-full h-full object-cover scale-105"
                />
                <div className="absolute inset-0 bg-black/70 backdrop-blur-[2px]"></div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/40"></div>
            </div>

            <div className="relative z-10 p-6 md:p-10 max-w-7xl mx-auto">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.6 }}
                    className="mb-16"
                >
                    <div className="flex flex-col md:flex-row justify-between items-end gap-6 border-b border-white/10 pb-8">
                        <div className="flex items-center gap-5">
                            <div className="p-3 bg-white/5 rounded-2xl backdrop-blur-md border border-white/10 shadow-[0_0_30px_rgba(34,211,238,0.15)]">
                                <img src={logo} alt="OceanIQ" className="w-10 h-10" />
                            </div>
                            <div>
                                <h1 className="text-4xl md:text-5xl font-bold text-white tracking-tight mb-2">
                                    Admin <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-500">Dashboard</span>
                                </h1>
                                <p className="text-gray-400 text-lg font-light">
                                    Welcome back. System performance is optimal.
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 px-4 py-2 bg-emerald-500/10 rounded-full border border-emerald-500/20 backdrop-blur-sm">
                                <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse shadow-[0_0_10px_rgba(52,211,153,0.5)]" />
                                <span className="text-sm font-medium text-emerald-200">System Live</span>
                            </div>
                            <div className="flex items-center gap-2 px-4 py-2 bg-white/5 rounded-full border border-white/10 backdrop-blur-sm">
                                <Server className="w-4 h-4 text-cyan-400" />
                                <span className="text-sm font-medium text-gray-300">v2.4.0</span>
                            </div>
                        </div>
                    </div>
                </motion.div>

                <motion.div
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                >
                    {features.map((feature, index) => (
                        <motion.div
                            key={index}
                            variants={itemVariants}
                            whileHover={{ y: -8, scale: 1.02 }}
                            className="relative group overflow-hidden rounded-3xl border border-white/10 bg-white/5 backdrop-blur-md transition-all duration-300 hover:border-cyan-500/30 hover:shadow-[0_0_30px_rgba(6,182,212,0.15)]"
                        >
                            <div className="absolute inset-0 bg-gradient-to-br from-cyan-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <div className="relative h-full p-8 flex flex-col">
                                <div className="flex justify-between items-start mb-6">
                                    <div className="p-3 bg-white/5 rounded-2xl border border-white/10 shadow-lg group-hover:scale-110 transition-transform duration-300 group-hover:bg-cyan-500/10 group-hover:border-cyan-500/20">
                                        {feature.icon}
                                    </div>
                                    <span className="px-3 py-1 bg-black/40 rounded-full text-xs font-medium text-gray-300 border border-white/5 backdrop-blur-md">
                                        {feature.stats}
                                    </span>
                                </div>

                                <h3 className="text-2xl font-bold text-white mb-3 group-hover:text-cyan-300 transition-colors">
                                    {feature.title}
                                </h3>
                                <p className="text-gray-400 text-sm mb-8 flex-grow leading-relaxed font-light group-hover:text-gray-300 transition-colors">
                                    {feature.description}
                                </p>

                                <Link to={feature.link}>
                                    <button className="w-full flex items-center justify-between px-5 py-4 bg-white/5 hover:bg-cyan-500/10 rounded-xl border border-white/10 transition-all duration-300 group/btn backdrop-blur-sm hover:border-cyan-500/30">
                                        <span className="font-semibold text-sm text-white tracking-wide group-hover:text-cyan-300 transition-colors">MANAGE</span>
                                        <ArrowRight className="w-4 h-4 text-white/70 group-hover/btn:translate-x-1 transition-transform group-hover/btn:text-cyan-400" />
                                    </button>
                                </Link>
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.6 }}
                    className="mt-16"
                >
                    <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-xl">
                        <div className="flex items-center gap-3 mb-8">
                            <div className="p-2 bg-cyan-500/20 rounded-lg">
                                <Activity className="w-5 h-5 text-cyan-400" />
                            </div>
                            <h3 className="text-xl font-bold text-white">Recent System Activity</h3>
                        </div>
                        <div className="space-y-1">
                            {[1, 2, 3].map((_, i) => (
                                <div key={i} className="group flex items-center justify-between py-4 border-b border-white/5 last:border-0 hover:bg-white/5 px-4 -mx-4 rounded-xl transition-all duration-300 cursor-default">
                                    <div className="flex items-center gap-4">
                                        <div className="relative">
                                            <div className="w-2 h-2 bg-cyan-400 rounded-full z-10 relative" />
                                            <div className="absolute inset-0 bg-cyan-400 rounded-full animate-ping opacity-75" />
                                        </div>
                                        <span className="text-gray-300 text-sm font-medium group-hover:text-white transition-colors">System check completed successfully</span>
                                    </div>
                                    <span className="text-gray-500 text-xs font-medium group-hover:text-cyan-400 transition-colors">2 mins ago</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </motion.div>
            </div>
        </div>
    );
};

export default Adminpage;