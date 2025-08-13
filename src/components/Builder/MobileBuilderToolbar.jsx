import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import SafeIcon from '../../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiSave, FiSearch, FiPlay, FiArrowLeft, FiClock, FiMoreVertical, FiX } = FiIcons;

function MobileBuilderToolbar({ title, onTitleChange, onSave, onToggleLibrary, isLibraryOpen, currentKhutbah }) {
  const navigate = useNavigate();
  const [showMenu, setShowMenu] = useState(false);
  const estimatedTime = currentKhutbah?.estimatedTime || 15;
  
  const handleBackClick = (e) => {
    e.preventDefault();
    onSave();
    navigate('/');
  };

  const handleSave = () => {
    onSave();
    setShowMenu(false);
  };

  const handleDeliver = () => {
    navigate(`/delivery/${currentKhutbah.id}`);
    setShowMenu(false);
  };

  const handleToggleLibrary = () => {
    onToggleLibrary();
    setShowMenu(false);
  };

  return (
    <>
      <div className="bg-white border-b border-gray-200 px-4 py-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3 flex-1 min-w-0">
            <button
              onClick={handleBackClick}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors touch-active"
              type="button"
            >
              <SafeIcon icon={FiArrowLeft} className="w-5 h-5" />
            </button>
            <input
              type="text"
              value={title}
              onChange={(e) => onTitleChange(e.target.value)}
              className="text-lg font-bold bg-transparent border-none outline-none text-gray-900 placeholder-gray-500 flex-1 min-w-0"
              placeholder="Khutbah Title"
            />
          </div>

          <div className="flex items-center space-x-2">
            <div className="flex items-center space-x-1 text-xs text-gray-600">
              <SafeIcon icon={FiClock} className="w-3 h-3" />
              <span>{estimatedTime}m</span>
            </div>

            <button
              onClick={() => setShowMenu(true)}
              className="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors touch-active"
              type="button"
            >
              <SafeIcon icon={FiMoreVertical} className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Overlay */}
      <AnimatePresence>
        {showMenu && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={() => setShowMenu(false)}
            />
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 safe-bottom"
            >
              <div className="p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Actions</h3>
                  <button
                    onClick={() => setShowMenu(false)}
                    className="p-2 hover:bg-gray-100 rounded-lg transition-colors touch-active"
                  >
                    <SafeIcon icon={FiX} className="w-5 h-5" />
                  </button>
                </div>

                <div className="space-y-2">
                  <button
                    onClick={handleToggleLibrary}
                    className={`w-full flex items-center space-x-3 px-4 py-3 rounded-lg transition-colors touch-active ${
                      isLibraryOpen ? 'bg-primary-100 text-primary-700' : 'bg-gray-100 text-gray-700'
                    }`}
                    type="button"
                  >
                    <SafeIcon icon={FiSearch} className="w-5 h-5" />
                    <span className="font-medium">Content Library</span>
                  </button>

                  <button
                    onClick={handleSave}
                    className="w-full flex items-center space-x-3 px-4 py-3 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors touch-active"
                    type="button"
                  >
                    <SafeIcon icon={FiSave} className="w-5 h-5" />
                    <span className="font-medium">Save Khutbah</span>
                  </button>

                  {currentKhutbah && (
                    <button
                      onClick={handleDeliver}
                      className="w-full flex items-center space-x-3 px-4 py-3 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors touch-active"
                      type="button"
                    >
                      <SafeIcon icon={FiPlay} className="w-5 h-5" />
                      <span className="font-medium">Deliver Mode</span>
                    </button>
                  )}
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}

export default MobileBuilderToolbar;