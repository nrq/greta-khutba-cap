import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import SafeIcon from '../../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiSave, FiSearch, FiPlay, FiArrowLeft, FiClock } = FiIcons;

function BuilderToolbar({ title, onTitleChange, onSave, onToggleLibrary, isLibraryOpen, currentKhutbah }) {
  const navigate = useNavigate();

  const estimatedTime = currentKhutbah?.estimatedTime || 15;
  
  const handleBackClick = (e) => {
    e.preventDefault();
    // Save before navigating away
    onSave();
    navigate('/');
  };

  return (
    <div className="bg-white border-b border-gray-200 px-6 py-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <button
            onClick={handleBackClick}
            className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
            type="button"
          >
            <SafeIcon icon={FiArrowLeft} className="w-5 h-5" />
          </button>
          <input
            type="text"
            value={title}
            onChange={(e) => onTitleChange(e.target.value)}
            className="text-xl font-bold bg-transparent border-none outline-none text-gray-900 placeholder-gray-500"
            placeholder="Khutbah Title"
          />
        </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2 text-sm text-gray-600">
            <SafeIcon icon={FiClock} className="w-4 h-4" />
            <span>{estimatedTime} min read</span>
          </div>

          <button
            onClick={onToggleLibrary}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              isLibraryOpen ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
            type="button"
          >
            <SafeIcon icon={FiSearch} className="w-4 h-4" />
            <span>Content Library</span>
          </button>

          <button
            onClick={onSave}
            className="flex items-center space-x-2 px-4 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
            type="button"
          >
            <SafeIcon icon={FiSave} className="w-4 h-4" />
            <span>Save</span>
          </button>

          {currentKhutbah && (
            <button
              onClick={() => navigate(`/delivery/${currentKhutbah.id}`)}
              className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
              type="button"
            >
              <SafeIcon icon={FiPlay} className="w-4 h-4" />
              <span>Deliver</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default BuilderToolbar;