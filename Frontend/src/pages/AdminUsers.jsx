import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Search, UserPlus, Shield, Mail, Calendar, MoreVertical, Check, X, Copy, Loader, User } from 'lucide-react';
import { Link } from 'react-router';
import axios_Client from '../utils/axios';
import adminbg from "../Assets/adminbg.jpg";

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [createdCreds, setCreatedCreds] = useState(null);

    const [roleChangeCandidate, setRoleChangeCandidate] = useState(null);

    const [formData, setFormData] = useState({
        Name: '',
        Emailid: '',
        password: '',
        role: 'admin'
    });

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        try {
            setLoading(true);
            const response = await axios_Client.get('/user/alluser');
            if (response.data.success) {
                setUsers(response.data.users);
            }
        } catch (error) {
            console.error("Error fetching users:", error);
        } finally {
            setLoading(false);
        }
    };

    const initiateRoleChange = (user) => {
        setRoleChangeCandidate(user);
    };

    const confirmRoleChange = async () => {
        if (!roleChangeCandidate) return;

        const userId = roleChangeCandidate._id;
        const currentRole = roleChangeCandidate.role;
        const newRole = currentRole === 'admin' ? 'user' : 'admin';

        setUsers(prev => prev.map(user =>
            user._id === userId ? { ...user, role: newRole } : user
        ));

        setRoleChangeCandidate(null); 

        try {
            await axios_Client.put(`/user/updateRole/${userId}`, { role: newRole });
        } catch (error) {
            console.error("Error updating role:", error);
            setUsers(prev => prev.map(user =>
                user._id === userId ? { ...user, role: currentRole } : user
            ));
            alert("Failed to update role.");
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleRegisterAdmin = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);
        try {
            const response = await axios_Client.post('/user/adminRegister', formData);
            setCreatedCreds(response.data.reply);
            fetchUsers();
        } catch (error) {
            console.error("Error registering admin:", error);
            alert("Failed to register admin. " + (error.response?.data?.message || ""));
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCreatedCreds(null);
        setFormData({
            Name: '',
            Emailid: '',
            password: '',
            role: 'admin'
        });
    };

    const copyToClipboard = (text) => {
        navigator.clipboard.writeText(text);
        alert("Copied to clipboard!");
    };

    const filteredUsers = users.filter(user =>
        user.Name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.Emailid.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="relative min-h-screen w-full overflow-hidden font-sans text-slate-800 bg-slate-50">
            <div className="fixed inset-0 z-0">
                <img
                    src={adminbg}
                    alt="Admin Background"
                    className="w-full h-full object-cover scale-105 opacity-10"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-slate-50/90 via-white/80 to-blue-50/50"></div>
            </div>

            <div className="relative z-10 p-6 md:p-10 max-w-7xl mx-auto">
                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-10">
                    <div className="flex items-center gap-4 w-full md:w-auto">
                        <Link to="/admin" className="p-2 bg-white rounded-lg hover:bg-slate-100 transition-colors border border-slate-200 shadow-sm text-slate-600">
                            <ArrowLeft className="w-5 h-5" />
                        </Link>
                        <div>
                            <h1 className="text-3xl font-bold text-slate-800 tracking-tight">
                                User <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">Management</span>
                            </h1>
                            <p className="text-slate-500 text-sm mt-1">Manage user access and permissions</p>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search users..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 shadow-sm transition-all"
                            />
                        </div>

                        <button
                            onClick={() => setIsModalOpen(true)}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 rounded-xl font-medium text-white shadow-lg shadow-cyan-500/20 transition-all hover:scale-105 active:scale-95"
                        >
                            <UserPlus className="w-4 h-4" />
                            <span>Add Admin</span>
                        </button>
                    </div>
                </div>

                <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
                    {loading ? (
                        <div className="flex justify-center items-center h-64">
                            <Loader className="w-8 h-8 text-cyan-600 animate-spin" />
                        </div>
                    ) : (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left border-collapse">
                                <thead>
                                    <tr className="bg-slate-50 border-b border-slate-200">
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">User</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Role</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider">Joined Date</th>
                                        <th className="px-6 py-4 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    <AnimatePresence>
                                        {filteredUsers.map((user) => (
                                            <motion.tr
                                                key={user._id}
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                                exit={{ opacity: 0 }}
                                                className="hover:bg-slate-50/50 transition-colors group"
                                            >
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-cyan-100 to-blue-100 flex items-center justify-center text-cyan-700 font-bold text-sm border border-cyan-200">
                                                            {user.Name.charAt(0).toUpperCase()}
                                                        </div>
                                                        <div>
                                                            <div className="font-medium text-slate-800">{user.Name}</div>
                                                            <div className="text-xs text-slate-500">{user.Emailid}</div>
                                                        </div>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${user.role === 'admin'
                                                        ? 'bg-purple-50 text-purple-700 border-purple-100'
                                                        : 'bg-slate-100 text-slate-600 border-slate-200'
                                                        }`}>
                                                        {user.role === 'admin' ? <Shield className="w-3 h-3" /> : <User className="w-3 h-3" />}
                                                        {user.role.charAt(0).toUpperCase() + user.role.slice(1)}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4">
                                                    <div className="flex items-center gap-2 text-sm text-slate-500">
                                                        <Calendar className="w-4 h-4 text-slate-400" />
                                                        {new Date(user.createdAt).toLocaleDateString('en-US', {
                                                            year: 'numeric',
                                                            month: 'short',
                                                            day: 'numeric'
                                                        })}
                                                    </div>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button
                                                        onClick={() => initiateRoleChange(user)}
                                                        className={`text-xs font-medium px-3 py-1.5 rounded-lg transition-all ${user.role === 'admin'
                                                            ? 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                                                            : 'bg-purple-50 text-purple-600 hover:bg-purple-100'
                                                            }`}
                                                    >
                                                        {user.role === 'admin' ? 'Demote to User' : 'Promote to Admin'}
                                                    </button>
                                                </td>
                                            </motion.tr>
                                        ))}
                                    </AnimatePresence>
                                </tbody>
                            </table>
                            {filteredUsers.length === 0 && (
                                <div className="text-center py-12 text-slate-400">
                                    <p>No users found matching your search.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <AnimatePresence>
                {roleChangeCandidate && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setRoleChangeCandidate(null)}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-sm bg-white rounded-2xl shadow-2xl overflow-hidden p-6"
                        >
                            <div className="flex flex-col items-center text-center">
                                <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-4 ${roleChangeCandidate.role === 'admin' ? 'bg-red-100 text-red-600' : 'bg-purple-100 text-purple-600'}`}>
                                    {roleChangeCandidate.role === 'admin' ? <User className="w-6 h-6" /> : <Shield className="w-6 h-6" />}
                                </div>
                                <h3 className="text-lg font-bold text-slate-800 mb-2">
                                    {roleChangeCandidate.role === 'admin' ? 'Demote Admin?' : 'Promote to Admin?'}
                                </h3>
                                <p className="text-slate-500 text-sm mb-6">
                                    Are you sure you want to change <strong>{roleChangeCandidate.Name}'s</strong> role to <strong>{roleChangeCandidate.role === 'admin' ? 'User' : 'Admin'}</strong>?
                                </p>
                                <div className="flex gap-3 w-full">
                                    <button
                                        onClick={() => setRoleChangeCandidate(null)}
                                        className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={confirmRoleChange}
                                        className={`flex-1 py-2.5 text-white rounded-xl font-medium shadow-lg transition-all ${roleChangeCandidate.role === 'admin'
                                            ? 'bg-red-600 hover:bg-red-700 shadow-red-500/20'
                                            : 'bg-purple-600 hover:bg-purple-700 shadow-purple-500/20'
                                            }`}
                                    >
                                        Confirm
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>

            <AnimatePresence>
                {isModalOpen && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={handleCloseModal}
                            className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="relative w-full max-w-md bg-white rounded-2xl shadow-2xl overflow-hidden"
                        >
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <h2 className="text-xl font-bold text-slate-800">
                                    {createdCreds ? 'Admin Created!' : 'Register New Admin'}
                                </h2>
                                <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600 transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="p-6">
                                {createdCreds ? (
                                    <div className="space-y-6">
                                        <div className="p-4 bg-green-50 border border-green-100 rounded-xl text-green-800 text-sm">
                                            <div className="flex items-center gap-2 mb-2 font-semibold">
                                                <Check className="w-4 h-4" />
                                                Success
                                            </div>
                                            Please share these credentials with the new admin immediately. They will not be shown again.
                                        </div>

                                        <div className="space-y-4">
                                            <div className="space-y-1">
                                                <label className="text-xs font-medium text-slate-500 uppercase">Email</label>
                                                <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 font-mono text-sm">
                                                    <span className="flex-1 truncate">{createdCreds.Email}</span>
                                                    <button onClick={() => copyToClipboard(createdCreds.Email)} className="text-slate-400 hover:text-cyan-600">
                                                        <Copy className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                            <div className="space-y-1">
                                                <label className="text-xs font-medium text-slate-500 uppercase">Password</label>
                                                <div className="flex items-center gap-2 p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-700 font-mono text-sm">
                                                    <span className="flex-1 truncate">{createdCreds.Password}</span>
                                                    <button onClick={() => copyToClipboard(createdCreds.Password)} className="text-slate-400 hover:text-cyan-600">
                                                        <Copy className="w-4 h-4" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <button
                                            onClick={handleCloseModal}
                                            className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-xl font-medium transition-colors"
                                        >
                                            Done
                                        </button>
                                    </div>
                                ) : (
                                    <form onSubmit={handleRegisterAdmin} className="space-y-4">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-slate-700">Full Name</label>
                                            <input
                                                name="Name"
                                                value={formData.Name}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                                placeholder="John Doe"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-slate-700">Email Address</label>
                                            <input
                                                type="email"
                                                name="Emailid"
                                                value={formData.Emailid}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                                placeholder="john@example.com"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-slate-700">Role</label>
                                            <div className="relative">
                                                <select
                                                    name="role"
                                                    value={formData.role}
                                                    onChange={handleInputChange}
                                                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all appearance-none"
                                                >
                                                    <option value="admin">Admin</option>
                                                    <option value="user">User</option>
                                                </select>
                                                <div className="absolute right-4 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
                                                    <Shield className="w-4 h-4" />
                                                </div>
                                            </div>
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-slate-700">Password</label>
                                            <input
                                                type="password"
                                                name="password"
                                                value={formData.password}
                                                onChange={handleInputChange}
                                                required
                                                minLength={8}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                                placeholder="••••••••"
                                            />
                                        </div>

                                        <div className="pt-4 flex gap-3">
                                            <button
                                                type="button"
                                                onClick={handleCloseModal}
                                                className="flex-1 py-2.5 border border-slate-200 text-slate-600 rounded-xl font-medium hover:bg-slate-50 transition-colors"
                                            >
                                                Cancel
                                            </button>
                                            <button
                                                type="submit"
                                                disabled={isSubmitting}
                                                className="flex-1 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-700 text-white rounded-xl font-medium hover:from-cyan-500 hover:to-blue-600 shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-70 flex justify-center items-center gap-2"
                                            >
                                                {isSubmitting ? (
                                                    <>
                                                        <Loader className="w-4 h-4 animate-spin" />
                                                        <span>Creating...</span>
                                                    </>
                                                ) : (
                                                    <span>Create Admin</span>
                                                )}
                                            </button>
                                        </div>
                                    </form>
                                )}
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminUsers;
