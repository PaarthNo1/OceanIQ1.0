import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Plus, Search, Edit2, Trash2, X, Upload, Image as ImageIcon, Save, Loader, Calendar, Filter, Eye } from 'lucide-react';
import { Link, useNavigate } from 'react-router';
import axios_Client from '../utils/axios';
import adminbg from "../Assets/adminbg.jpg";

const AdminNews = () => {
    const navigate = useNavigate();
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [dateFilter, setDateFilter] = useState('');
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [currentNews, setCurrentNews] = useState(null);
    const [previewImage, setPreviewImage] = useState(null);
    const fileInputRef = useRef(null);

    const [formData, setFormData] = useState({
        title: '',
        excerpt: '',
        content: '',
        category: 'Announcement',
        tags: '',
        publisher: 'OceanIQ',
        readTime: '5 min read',
        image: null
    });

    useEffect(() => {
        fetchNews();
    }, []);

    const fetchNews = async () => {
        try {
            setLoading(true);
            const response = await axios_Client.get('/news/getNews');
            setNews(response.data);
        } catch (error) {
            console.error("Error fetching news:", error);
        } finally {
            setLoading(false);
        }
    };

    const handleOpenModal = (newsItem = null) => {
        if (newsItem) {
            setCurrentNews(newsItem);
            setFormData({
                title: newsItem.title,
                excerpt: newsItem.excerpt,
                content: newsItem.content || '',
                category: newsItem.category,
                tags: newsItem.tags ? newsItem.tags.join(', ') : '',
                publisher: newsItem.publisher,
                readTime: newsItem.readTime,
                image: null
            });
            setPreviewImage(newsItem.image);
        } else {
            setCurrentNews(null);
            setFormData({
                title: '',
                excerpt: '',
                content: '',
                category: 'Announcement',
                tags: '',
                publisher: 'OceanIQ',
                readTime: '5 min read',
                image: null
            });
            setPreviewImage(null);
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setCurrentNews(null);
        setPreviewImage(null);
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleImageChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setFormData(prev => ({ ...prev, image: file }));
            setPreviewImage(URL.createObjectURL(file));
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSubmitting(true);

        try {
            const data = new FormData();
            data.append('title', formData.title);
            data.append('excerpt', formData.excerpt);
            data.append('content', formData.content);
            data.append('category', formData.category);
            data.append('tags', formData.tags);
            data.append('publisher', formData.publisher);
            data.append('readTime', formData.readTime);
            if (formData.image) {
                data.append('image', formData.image);
            }

            if (currentNews) {
                await axios_Client.put(`/news/updateNews/${currentNews._id}`, data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            } else {
                await axios_Client.post('/news/createNews', data, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                });
            }

            await fetchNews();
            handleCloseModal();
        } catch (error) {
            console.error("Error saving news:", error);
            alert("Failed to save news. Please try again.");
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDelete = async (id) => {
        if (window.confirm("Are you sure you want to delete this news item?")) {
            try {
                await axios_Client.delete(`/news/deleteNews/${id}`);
                fetchNews();
            } catch (error) {
                console.error("Error deleting news:", error);
                alert("Failed to delete news.");
            }
        }
    };

    const filteredNews = news.filter(item => {
        const matchesSearch = item.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
            item.category.toLowerCase().includes(searchTerm.toLowerCase());

        const itemDate = new Date(item.createdAt).toISOString().split('T')[0];
        const matchesDate = dateFilter ? itemDate === dateFilter : true;

        return matchesSearch && matchesDate;
    });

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
                                News <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-600 to-blue-600">Management</span>
                            </h1>
                            <p className="text-slate-500 text-sm mt-1">Create and manage platform announcements</p>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row items-center gap-4 w-full md:w-auto">
                        <div className="relative w-full sm:w-auto">
                            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                <Calendar className="h-4 w-4 text-slate-400" />
                            </div>
                            <input
                                type="date"
                                value={dateFilter}
                                onChange={(e) => setDateFilter(e.target.value)}
                                className="w-full sm:w-auto pl-10 pr-3 py-2.5 bg-white border border-slate-200 rounded-xl text-sm text-slate-600 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 shadow-sm transition-all"
                            />
                        </div>

                        <div className="relative w-full sm:w-64">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                            <input
                                type="text"
                                placeholder="Search news..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="w-full bg-white border border-slate-200 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-800 focus:outline-none focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 shadow-sm transition-all"
                            />
                        </div>

                        <button
                            onClick={() => handleOpenModal()}
                            className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 rounded-xl font-medium text-white shadow-lg shadow-cyan-500/20 transition-all hover:scale-105 active:scale-95"
                        >
                            <Plus className="w-4 h-4" />
                            <span>Add News</span>
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="flex justify-center items-center h-64">
                        <Loader className="w-8 h-8 text-cyan-600 animate-spin" />
                    </div>
                ) : (
                    <div className="grid grid-cols-1 gap-4">
                        <AnimatePresence>
                            {filteredNews.map((item) => (
                                <motion.div
                                    key={item._id}
                                    initial={{ opacity: 0, y: 10 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    exit={{ opacity: 0, scale: 0.95 }}
                                    layout
                                    className="group relative bg-white border border-slate-200 rounded-2xl p-4 flex flex-col sm:flex-row gap-6 hover:shadow-lg hover:border-cyan-200 transition-all duration-300"
                                >
                                    <div className="w-full sm:w-48 h-32 rounded-xl overflow-hidden flex-shrink-0 relative">
                                        <img
                                            src={item.image || "https://images.unsplash.com/photo-1507525428034-b723cf961d3e?q=80&w=1200&auto=format&fit=crop"}
                                            alt={item.title}
                                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                                        />
                                        <div className="absolute inset-0 bg-black/10 group-hover:bg-transparent transition-colors" />
                                    </div>

                                    <div className="flex-1 flex flex-col justify-between">
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <span className="px-2.5 py-0.5 bg-cyan-50 text-cyan-700 text-xs font-semibold rounded-full border border-cyan-100">
                                                    {item.category}
                                                </span>
                                                <span className="text-xs text-slate-400">•</span>
                                                <span className="text-xs text-slate-500">{new Date(item.createdAt).toLocaleDateString()}</span>
                                            </div>
                                            <h3
                                                onClick={() => navigate(`/news/${item._id}`)}
                                                className="text-lg font-bold text-slate-800 mb-2 group-hover:text-cyan-700 transition-colors cursor-pointer hover:underline"
                                            >
                                                {item.title}
                                            </h3>
                                            <p className="text-slate-500 text-sm line-clamp-2">
                                                {item.excerpt}
                                            </p>
                                        </div>

                                        <div className="flex items-center gap-4 mt-4 sm:mt-0">
                                            <div className="flex items-center gap-2 text-xs text-slate-400">
                                                <span>{item.readTime}</span>
                                                {item.tags && item.tags.length > 0 && (
                                                    <>
                                                        <span>•</span>
                                                        <span className="truncate max-w-[150px]">{item.tags.join(', ')}</span>
                                                    </>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex sm:flex-col items-center justify-end gap-2 sm:border-l sm:border-slate-100 sm:pl-6">
                                        <button
                                            onClick={() => navigate(`/news/${item._id}`)}
                                            className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all"
                                            title="Read"
                                        >
                                            <Eye className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleOpenModal(item)}
                                            className="p-2 text-slate-400 hover:text-cyan-600 hover:bg-cyan-50 rounded-lg transition-all"
                                            title="Edit"
                                        >
                                            <Edit2 className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => handleDelete(item._id)}
                                            className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                                            title="Delete"
                                        >
                                            <Trash2 className="w-5 h-5" />
                                        </button>
                                    </div>
                                </motion.div>
                            ))}
                        </AnimatePresence>
                        {filteredNews.length === 0 && (
                            <div className="text-center py-20 text-slate-400">
                                <p>No news items found matching your criteria.</p>
                            </div>
                        )}
                    </div>
                )}
            </div>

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
                            className="relative w-full max-w-2xl bg-white rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col"
                        >
                            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
                                <h2 className="text-xl font-bold text-slate-800">
                                    {currentNews ? 'Edit News' : 'Create News'}
                                </h2>
                                <button onClick={handleCloseModal} className="text-slate-400 hover:text-slate-600 transition-colors">
                                    <X className="w-5 h-5" />
                                </button>
                            </div>

                            <div className="p-6 overflow-y-auto custom-scrollbar">
                                <form onSubmit={handleSubmit} className="space-y-5">
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-slate-700">Title</label>
                                            <input
                                                name="title"
                                                value={formData.title}
                                                onChange={handleInputChange}
                                                required
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                                placeholder="Enter article title"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-slate-700">Category</label>
                                            <select
                                                name="category"
                                                value={formData.category}
                                                onChange={handleInputChange}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                            >
                                                <option>Announcement</option>
                                                <option>Platform</option>
                                                <option>Research</option>
                                                <option>Deployment</option>
                                                <option>Event</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700">Excerpt</label>
                                        <textarea
                                            name="excerpt"
                                            value={formData.excerpt}
                                            onChange={handleInputChange}
                                            required
                                            rows={2}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all resize-none"
                                            placeholder="Short summary for the card view"
                                        />
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700">Content</label>
                                        <textarea
                                            name="content"
                                            value={formData.content}
                                            onChange={handleInputChange}
                                            rows={6}
                                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all resize-none"
                                            placeholder="Full article content..."
                                        />
                                    </div>

                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-slate-700">Tags (comma separated)</label>
                                            <input
                                                name="tags"
                                                value={formData.tags}
                                                onChange={handleInputChange}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                                placeholder="e.g. AI, Ocean, Update"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            <label className="text-sm font-medium text-slate-700">Read Time</label>
                                            <input
                                                name="readTime"
                                                value={formData.readTime}
                                                onChange={handleInputChange}
                                                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-slate-800 focus:border-cyan-500 focus:ring-1 focus:ring-cyan-500 outline-none transition-all"
                                                placeholder="e.g. 5 min read"
                                            />
                                        </div>
                                    </div>

                                    <div className="space-y-2">
                                        <label className="text-sm font-medium text-slate-700">Cover Image</label>
                                        <div
                                            onClick={() => fileInputRef.current?.click()}
                                            className="relative w-full h-48 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center cursor-pointer hover:border-cyan-500 hover:bg-cyan-50/50 transition-all overflow-hidden group"
                                        >
                                            {previewImage ? (
                                                <>
                                                    <img src={previewImage} alt="Preview" className="w-full h-full object-cover" />
                                                    <div className="absolute inset-0 bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <p className="text-white font-medium">Change Image</p>
                                                    </div>
                                                </>
                                            ) : (
                                                <div className="text-center p-4">
                                                    <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-3 text-cyan-600">
                                                        <ImageIcon className="w-6 h-6" />
                                                    </div>
                                                    <p className="text-sm text-slate-600 font-medium">Click to upload image</p>
                                                    <p className="text-xs text-slate-400 mt-1">SVG, PNG, JPG or GIF</p>
                                                </div>
                                            )}
                                            <input
                                                type="file"
                                                ref={fileInputRef}
                                                onChange={handleImageChange}
                                                className="hidden"
                                                accept="image/*"
                                            />
                                        </div>
                                    </div>
                                </form>
                            </div>

                            <div className="p-6 border-t border-slate-100 bg-slate-50/50 flex justify-end gap-3">
                                <button
                                    onClick={handleCloseModal}
                                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 hover:bg-slate-100 transition-colors font-medium"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSubmit}
                                    disabled={isSubmitting}
                                    className="flex items-center gap-2 px-6 py-2.5 bg-gradient-to-r from-cyan-600 to-blue-700 hover:from-cyan-500 hover:to-blue-600 rounded-xl font-medium text-white shadow-lg shadow-cyan-500/20 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
                                >
                                    {isSubmitting ? (
                                        <>
                                            <Loader className="w-4 h-4 animate-spin" />
                                            <span>Saving...</span>
                                        </>
                                    ) : (
                                        <>
                                            <Save className="w-4 h-4" />
                                            <span>Save Changes</span>
                                        </>
                                    )}
                                </button>
                            </div>
                        </motion.div>
                    </div>
                )}
            </AnimatePresence>
        </div>
    );
};

export default AdminNews;
