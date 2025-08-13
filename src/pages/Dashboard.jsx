import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiPlus, FiEdit3, FiClock, FiCalendar, FiTrendingUp } = FiIcons;

function Dashboard() {
  const { state, actions } = useApp();
  const { khutbahs } = state;

  const recentKhutbahs = khutbahs
    .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt))
    .slice(0, 3);

  const stats = {
    totalKhutbahs: khutbahs.length,
    thisMonth: khutbahs.filter(k => {
      const date = new Date(k.createdAt);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    }).length,
    avgTime: khutbahs.length > 0 
      ? Math.round(khutbahs.reduce((acc, k) => acc + (k.estimatedTime || 15), 0) / khutbahs.length)
      : 15
  };

  const handleNewKhutbah = () => {
    actions.createKhutbah({
      title: 'New Khutbah',
      content: ''
    });
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto h-full overflow-y-auto mobile-scroll min-h-screen pb-20">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 md:mb-8"
      >
        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-2">
          As-salāmu ʿalaykum, Imam
        </h1>
        <p className="text-sm md:text-base text-gray-600">
          Ready to craft your next impactful Khutbah? Let's begin with inspiration and guidance.
        </p>
      </motion.div>

      {/* Quick Actions */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6 mb-6 md:mb-8"
      >
        <Link
          to="/builder"
          onClick={handleNewKhutbah}
          className="group bg-gradient-to-br from-primary-500 to-primary-600 rounded-xl p-4 md:p-6 text-white hover:from-primary-600 hover:to-primary-700 transition-all duration-300 transform hover:scale-105 touch-active"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-lg md:text-xl font-bold mb-1 md:mb-2">Start New Khutbah</h3>
              <p className="text-sm md:text-base opacity-90">Begin crafting your sermon with our guided builder</p>
            </div>
            <SafeIcon icon={FiPlus} className="w-6 md:w-8 h-6 md:h-8 opacity-80 group-hover:opacity-100 ml-3" />
          </div>
        </Link>

        <Link
          to="/templates"
          className="group bg-white border-2 border-gray-200 rounded-xl p-4 md:p-6 hover:border-primary-300 transition-all duration-300 transform hover:scale-105 touch-active"
        >
          <div className="flex items-center justify-between">
            <div className="flex-1">
              <h3 className="text-lg md:text-xl font-bold text-gray-900 mb-1 md:mb-2">Browse Templates</h3>
              <p className="text-sm md:text-base text-gray-600">Start with pre-built structures for common topics</p>
            </div>
            <SafeIcon icon={FiEdit3} className="w-6 md:w-8 h-6 md:h-8 text-gray-400 group-hover:text-primary-500 ml-3" />
          </div>
        </Link>
      </motion.div>

      {/* Stats Grid */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="grid grid-cols-1 sm:grid-cols-3 gap-4 md:gap-6 mb-6 md:mb-8"
      >
        <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm text-gray-600 mb-1">Total Khutbahs</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stats.totalKhutbahs}</p>
            </div>
            <div className="w-10 md:w-12 h-10 md:h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <SafeIcon icon={FiEdit3} className="w-5 md:w-6 h-5 md:h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm text-gray-600 mb-1">This Month</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stats.thisMonth}</p>
            </div>
            <div className="w-10 md:w-12 h-10 md:h-12 bg-green-100 rounded-lg flex items-center justify-center">
              <SafeIcon icon={FiCalendar} className="w-5 md:w-6 h-5 md:h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl p-4 md:p-6 border border-gray-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs md:text-sm text-gray-600 mb-1">Avg. Duration</p>
              <p className="text-xl md:text-2xl font-bold text-gray-900">{stats.avgTime}min</p>
            </div>
            <div className="w-10 md:w-12 h-10 md:h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <SafeIcon icon={FiClock} className="w-5 md:w-6 h-5 md:h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </motion.div>

      {/* Recent Khutbahs */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-white rounded-xl border border-gray-200 mb-6"
      >
        <div className="p-4 md:p-6 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg md:text-xl font-bold text-gray-900">Recent Khutbahs</h2>
            <Link
              to="/library"
              className="text-primary-600 hover:text-primary-700 font-medium text-xs md:text-sm"
            >
              View All
            </Link>
          </div>
        </div>

        <div className="p-4 md:p-6">
          {recentKhutbahs.length > 0 ? (
            <div className="space-y-4">
              {recentKhutbahs.map((khutbah) => (
                <Link
                  key={khutbah.id}
                  to={`/builder/${khutbah.id}`}
                  className="block p-3 md:p-4 rounded-lg border border-gray-200 hover:border-primary-300 hover:bg-primary-50 transition-colors touch-active"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <h3 className="font-semibold text-gray-900 mb-1 truncate">{khutbah.title}</h3>
                      <p className="text-xs md:text-sm text-gray-600">
                        Updated {new Date(khutbah.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center space-x-1 md:space-x-2 text-gray-500 ml-3">
                      <SafeIcon icon={FiClock} className="w-3 md:w-4 h-3 md:h-4" />
                      <span className="text-xs md:text-sm">{khutbah.estimatedTime || 15}min</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-6 md:py-8">
              <SafeIcon icon={FiEdit3} className="w-10 md:w-12 h-10 md:h-12 text-gray-300 mx-auto mb-3 md:mb-4" />
              <p className="text-sm md:text-base text-gray-600 mb-3 md:mb-4">No Khutbahs yet</p>
              <Link
                to="/builder"
                onClick={handleNewKhutbah}
                className="inline-flex items-center px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm md:text-base touch-active"
              >
                <SafeIcon icon={FiPlus} className="w-4 h-4 mr-2" />
                Create Your First Khutbah
              </Link>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
}

export default Dashboard;