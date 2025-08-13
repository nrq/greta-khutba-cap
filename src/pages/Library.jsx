import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiSearch, FiPlus, FiEdit3, FiTrash2, FiClock, FiCalendar } = FiIcons;

function Library() {
  const { state, actions } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('updated');

  const filteredKhutbahs = state.khutbahs
    .filter(khutbah => 
      khutbah.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      khutbah.content.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .sort((a, b) => {
      if (sortBy === 'updated') {
        return new Date(b.updatedAt) - new Date(a.updatedAt);
      } else if (sortBy === 'created') {
        return new Date(b.createdAt) - new Date(a.createdAt);
      } else if (sortBy === 'title') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to delete this Khutbah?')) {
      actions.deleteKhutbah(id);
    }
  };

  const handleNewKhutbah = () => {
    actions.createKhutbah({
      title: 'New Khutbah',
      content: ''
    });
  };

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto h-full overflow-y-auto mobile-scroll">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-6 md:mb-8 space-y-4 sm:space-y-0">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-900 mb-1 md:mb-2">My Library</h1>
          <p className="text-sm md:text-base text-gray-600">Manage and organize your Khutbahs</p>
        </div>
        
        <Link
          to="/builder"
          onClick={handleNewKhutbah}
          className="flex items-center justify-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors touch-active"
        >
          <SafeIcon icon={FiPlus} className="w-4 h-4" />
          <span className="text-sm md:text-base">New Khutbah</span>
        </Link>
      </div>

      {/* Search and Filters */}
      <div className="bg-white rounded-xl border border-gray-200 p-4 md:p-6 mb-6 md:mb-8">
        <div className="flex flex-col space-y-4">
          <div className="relative">
            <SafeIcon icon={FiSearch} className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search khutbahs..."
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none text-base"
            />
          </div>

          <div className="flex items-center justify-between">
            <span className="text-xs md:text-sm text-gray-600">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none text-sm md:text-base"
            >
              <option value="updated">Last Updated</option>
              <option value="created">Date Created</option>
              <option value="title">Title</option>
            </select>
          </div>
        </div>
      </div>

      {/* Khutbahs Grid */}
      {filteredKhutbahs.length > 0 ? (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 pb-6"
        >
          {filteredKhutbahs.map((khutbah) => (
            <KhutbahCard
              key={khutbah.id}
              khutbah={khutbah}
              onDelete={handleDelete}
            />
          ))}
        </motion.div>
      ) : (
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center py-12 md:py-16"
        >
          <SafeIcon icon={FiEdit3} className="w-12 md:w-16 h-12 md:h-16 text-gray-300 mx-auto mb-4 md:mb-6" />
          <h3 className="text-lg md:text-xl font-semibold text-gray-900 mb-2">
            {searchQuery ? 'No khutbahs found' : 'No khutbahs yet'}
          </h3>
          <p className="text-sm md:text-base text-gray-600 mb-4 md:mb-6 px-4">
            {searchQuery
              ? 'Try adjusting your search terms'
              : 'Start building your first Khutbah to see it here'
            }
          </p>
          {!searchQuery && (
            <Link
              to="/builder"
              onClick={handleNewKhutbah}
              className="inline-flex items-center space-x-2 px-4 md:px-6 py-2 md:py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm md:text-base touch-active"
            >
              <SafeIcon icon={FiPlus} className="w-4 h-4" />
              <span>Create Your First Khutbah</span>
            </Link>
          )}
        </motion.div>
      )}
    </div>
  );
}

function KhutbahCard({ khutbah, onDelete }) {
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  const getPreview = (content) => {
    const text = content.replace(/<[^>]*>/g, '');
    return text.length > 150 ? text.substring(0, 150) + '...' : text;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -2 }}
      className="bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300 touch-active"
    >
      <div className="p-4 md:p-6">
        <div className="flex items-start justify-between mb-3 md:mb-4">
          <h3 className="text-base md:text-lg font-semibold text-gray-900 line-clamp-2 flex-1">
            {khutbah.title}
          </h3>
          <button
            onClick={() => onDelete(khutbah.id)}
            className="p-1 ml-2 text-gray-400 hover:text-red-600 transition-colors touch-active"
          >
            <SafeIcon icon={FiTrash2} className="w-4 h-4" />
          </button>
        </div>

        <p className="text-gray-600 text-xs md:text-sm mb-3 md:mb-4 line-clamp-3">
          {getPreview(khutbah.content)}
        </p>

        <div className="flex items-center justify-between text-xs md:text-sm text-gray-500 mb-3 md:mb-4">
          <div className="flex items-center space-x-1 md:space-x-2">
            <SafeIcon icon={FiCalendar} className="w-3 md:w-4 h-3 md:h-4" />
            <span>{formatDate(khutbah.updatedAt)}</span>
          </div>
          <div className="flex items-center space-x-1 md:space-x-2">
            <SafeIcon icon={FiClock} className="w-3 md:w-4 h-3 md:h-4" />
            <span>{khutbah.estimatedTime || 15}min</span>
          </div>
        </div>

        <Link
          to={`/builder/${khutbah.id}`}
          className="flex items-center justify-center space-x-2 w-full px-3 md:px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors text-sm md:text-base touch-active"
        >
          <SafeIcon icon={FiEdit3} className="w-4 h-4" />
          <span>Edit</span>
        </Link>
      </div>
    </motion.div>
  );
}

export default Library;