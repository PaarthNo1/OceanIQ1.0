import React, { useState, useEffect } from 'react';
import { Plus, Search, Filter, Bell, TrendingUp } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import AOS from 'aos';
import 'aos/dist/aos.css';
import EmptyState from '../component/EmptyState';
import AlertCard from '../component/AlertCard';
import AlertForm from '../component/AlertForm';
import AlertDetailsModal from '../component/AlertDetailsModal';

const mockApi = {
  fetchAlerts: async () => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const storedAlerts = localStorage.getItem('ocean_alerts');
        resolve(storedAlerts ? JSON.parse(storedAlerts) : []);
      }, 800);
    });
  },
  createAlert: async (alertData) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        const newAlert = { ...alertData, id: Date.now(), active: true, createdAt: new Date().toISOString() };
        resolve(newAlert);
      }, 600);
    });
  },
  deleteAlert: async (id) => {
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve(id);
      }, 400);
    });
  }
};

export default function AlertPage() {
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [selectedAlert, setSelectedAlert] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    AOS.init({
      duration: 800,
      once: true,
      easing: 'ease-out',
    });
    loadAlerts();
  }, []);

  const loadAlerts = async () => {
    setLoading(true);
    try {
      const data = await mockApi.fetchAlerts();
      setAlerts(data);
    } catch (error) {
      console.error('Failed to load alerts:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAlert = async (data) => {
    try {
      const newAlert = await mockApi.createAlert(data);
      const updatedAlerts = [newAlert, ...alerts];
      setAlerts(updatedAlerts);
      localStorage.setItem('ocean_alerts', JSON.stringify(updatedAlerts));
      setShowCreateForm(false);
    } catch (error) {
      console.error('Failed to create alert:', error);
    }
  };

  const handleDeleteAlert = async (id) => {
    try {
      await mockApi.deleteAlert(id);
      const updatedAlerts = alerts.filter(a => a.id !== id);
      setAlerts(updatedAlerts);
      localStorage.setItem('ocean_alerts', JSON.stringify(updatedAlerts));
      setSelectedAlert(null);
    } catch (error) {
      console.error('Failed to delete alert:', error);
    }
  };

  const handleEditAlert = (alert) => {
    console.log('Edit alert:', alert);
  };

  const handleToggleActive = async (id) => {
    try {
      const updatedAlerts = alerts.map(a =>
        a.id === id ? { ...a, active: !a.active } : a
      );
      setAlerts(updatedAlerts);
      localStorage.setItem('ocean_alerts', JSON.stringify(updatedAlerts));
    } catch (error) {
      console.error('Failed to toggle alert:', error);
    }
  };

  const filteredAlerts = alerts.filter(alert =>
    alert.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    alert.parameter.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#E8F1F2] p-4">
      <div className="max-w-[1600px] mx-auto">
        <div className="mb-8">
          <div className="bg-gradient-to-r from-[#3C808B]/5 to-transparent rounded-2xl p-6 border-l-4 border-[#3C808B]" data-aos="fade-down">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="bg-gradient-to-br from-[#3C808B] to-[#2a5f68] p-3 rounded-lg shadow-md">
                  <Bell className="w-7 h-7 text-white" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-800 to-gray-600 bg-clip-text text-transparent">
                    Alert Management
                  </h1>
                  <p className="text-gray-600 flex items-center gap-2 mt-1">
                    <span className="text-[#3C808B] font-semibold">•</span>
                    Monitor ocean parameters and get notified instantly when thresholds are exceeded
                  </p>
                </div>
              </div>

              {alerts.length > 0 && !showCreateForm && (
                <button
                  onClick={() => setShowCreateForm(true)}
                  className="flex items-center gap-2 bg-gradient-to-r from-[#3C808B] to-[#2a5f68] text-white px-6 py-3 rounded-xl font-semibold hover:from-[#2a5f68] hover:to-[#3C808B] transition-all duration-300 shadow-md hover:shadow-lg whitespace-nowrap"
                  data-aos="fade-left"
                >
                  <Plus size={20} />
                  New Alert
                </button>
              )}
            </div>
          </div>

          {alerts.length > 0 && !showCreateForm && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6" data-aos="fade-up">
              <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#3C808B]/10 rounded-lg">
                    <Bell size={20} className="text-[#3C808B]" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Total Alerts</p>
                    <p className="text-2xl font-bold text-gray-900">{alerts.length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-green-100 rounded-lg">
                    <TrendingUp size={20} className="text-green-600" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Active Alerts</p>
                    <p className="text-2xl font-bold text-gray-900">{alerts.filter(a => a.active).length}</p>
                  </div>
                </div>
              </div>
              <div className="bg-white rounded-xl p-4 border border-gray-100 shadow-sm">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <Bell size={20} className="text-gray-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500">Inactive Alerts</p>
                    <p className="text-2xl font-bold text-gray-900">{alerts.filter(a => !a.active).length}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        <AnimatePresence mode="wait">
          {showCreateForm ? (
            <div className="flex justify-center pb-12">
              <AlertForm
                onSubmit={handleCreateAlert}
                onCancel={() => setShowCreateForm(false)}
              />
            </div>
          ) : loading ? (
            <div className="flex justify-center items-center h-96">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-[#3C808B]"></div>
            </div>
          ) : alerts.length === 0 ? (
            <div className="py-12">
              <EmptyState onCreate={() => setShowCreateForm(true)} />
            </div>
          ) : (
            <div className="pb-12">
              <div className="flex flex-col sm:flex-row gap-4 mb-8 bg-white/80 backdrop-blur-sm p-4 rounded-2xl border-2 border-[#3C808B]/20 shadow-sm" data-aos="fade-up">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={20} />
                  <input
                    type="text"
                    placeholder="Search alerts..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-white border border-gray-200 rounded-xl pl-12 pr-4 py-3.5 text-gray-900 placeholder-gray-400 focus:border-[#3C808B] focus:ring-2 focus:ring-[#3C808B]/20 focus:outline-none transition-all"
                  />
                </div>
                <button className="flex items-center justify-center gap-2 px-6 py-3.5 bg-white border border-gray-200 rounded-xl text-gray-600 hover:text-[#3C808B] hover:border-[#3C808B]/50 hover:bg-[#3C808B]/5 transition-all font-medium whitespace-nowrap">
                  <Filter size={20} />
                  <span className="hidden sm:inline">Filters</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredAlerts.map((alert, index) => (
                  <div key={alert.id} data-aos="fade-up" data-aos-delay={index * 100}>
                    <AlertCard
                      alert={alert}
                      onClick={setSelectedAlert}
                      onEdit={handleEditAlert}
                      onToggleActive={handleToggleActive}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </AnimatePresence>

        <AnimatePresence>
          {selectedAlert && (
            <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/40 backdrop-blur-sm">
              <AlertDetailsModal
                alert={selectedAlert}
                onClose={() => setSelectedAlert(null)}
                onDelete={handleDeleteAlert}
              />
            </div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}