import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiPlay, FiPause, FiSquare, FiArrowLeft, FiSettings, FiClock } = FiIcons;

function DeliveryMode() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state } = useApp();
  const [khutbah, setKhutbah] = useState(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [scrollSpeed, setScrollSpeed] = useState(20);
  const [fontSize, setFontSize] = useState(24);
  const [progress, setProgress] = useState(0);
  const [showSettings, setShowSettings] = useState(false);

  useEffect(() => {
    const foundKhutbah = state.khutbahs.find(k => k.id === id);
    if (foundKhutbah) {
      setKhutbah(foundKhutbah);
    } else {
      navigate('/library');
    }
  }, [id, state.khutbahs, navigate]);

  useEffect(() => {
    let interval;
    if (isPlaying) {
      interval = setInterval(() => {
        const contentElement = document.getElementById('khutbah-content');
        if (contentElement) {
          contentElement.scrollTop += 1;
          
          // Calculate progress
          const scrollTop = contentElement.scrollTop;
          const scrollHeight = contentElement.scrollHeight - contentElement.clientHeight;
          const newProgress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
          setProgress(Math.min(newProgress, 100));
          
          // Auto-stop at end
          if (newProgress >= 99) {
            setIsPlaying(false);
          }
        }
      }, scrollSpeed);
    }
    
    return () => clearInterval(interval);
  }, [isPlaying, scrollSpeed]);

  const togglePlayPause = () => {
    setIsPlaying(!isPlaying);
  };

  const resetScroll = () => {
    setIsPlaying(false);
    setProgress(0);
    const contentElement = document.getElementById('khutbah-content');
    if (contentElement) {
      contentElement.scrollTop = 0;
    }
  };

  const handleManualScroll = () => {
    const contentElement = document.getElementById('khutbah-content');
    if (contentElement) {
      const scrollTop = contentElement.scrollTop;
      const scrollHeight = contentElement.scrollHeight - contentElement.clientHeight;
      const newProgress = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      setProgress(Math.min(newProgress, 100));
    }
  };

  if (!khutbah) {
    return (
      <div className="min-h-screen bg-black flex items-center justify-center">
        <div className="text-white text-xl">Loading...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-white relative">
      {/* Control Bar */}
      <div className="absolute top-0 left-0 right-0 bg-black bg-opacity-90 backdrop-blur-sm z-10 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <button
              onClick={() => navigate('/library')}
              className="p-2 text-gray-300 hover:text-white transition-colors"
            >
              <SafeIcon icon={FiArrowLeft} className="w-6 h-6" />
            </button>
            <h1 className="text-xl font-semibold truncate max-w-md">{khutbah.title}</h1>
          </div>

          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2 text-sm text-gray-300">
              <SafeIcon icon={FiClock} className="w-4 h-4" />
              <span>{khutbah.estimatedTime || 15} min</span>
            </div>

            <button
              onClick={() => setShowSettings(!showSettings)}
              className="p-2 text-gray-300 hover:text-white transition-colors"
            >
              <SafeIcon icon={FiSettings} className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2">
              <button
                onClick={resetScroll}
                className="p-2 text-gray-300 hover:text-white transition-colors"
              >
                <SafeIcon icon={FiSquare} className="w-5 h-5" />
              </button>
              <button
                onClick={togglePlayPause}
                className="p-3 bg-primary-600 hover:bg-primary-700 rounded-full transition-colors"
              >
                <SafeIcon icon={isPlaying ? FiPause : FiPlay} className="w-6 h-6" />
              </button>
            </div>
          </div>
        </div>

        {/* Progress Bar */}
        <div className="mt-4 bg-gray-700 rounded-full h-2">
          <div
            className="bg-primary-600 h-2 rounded-full transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>

      {/* Settings Panel */}
      {showSettings && (
        <motion.div
          initial={{ opacity: 0, x: 300 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 300 }}
          className="absolute top-20 right-4 bg-gray-900 rounded-lg p-6 z-20 w-80"
        >
          <h3 className="text-lg font-semibold mb-4">Display Settings</h3>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium mb-2">Font Size</label>
              <input
                type="range"
                min="16"
                max="36"
                value={fontSize}
                onChange={(e) => setFontSize(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-sm text-gray-400 mt-1">{fontSize}px</div>
            </div>

            <div>
              <label className="block text-sm font-medium mb-2">Scroll Speed</label>
              <input
                type="range"
                min="5"
                max="50"
                value={scrollSpeed}
                onChange={(e) => setScrollSpeed(Number(e.target.value))}
                className="w-full"
              />
              <div className="text-sm text-gray-400 mt-1">
                {scrollSpeed < 15 ? 'Slow' : scrollSpeed < 30 ? 'Medium' : 'Fast'}
              </div>
            </div>
          </div>
        </motion.div>
      )}

      {/* Content */}
      <div
        id="khutbah-content"
        className="pt-32 pb-20 px-8 max-w-4xl mx-auto overflow-y-auto h-screen"
        style={{ fontSize: `${fontSize}px`, lineHeight: '1.8' }}
        onScroll={handleManualScroll}
      >
        <div
          className="font-serif leading-relaxed"
          dangerouslySetInnerHTML={{ __html: khutbah.content }}
        />
      </div>

      <style jsx>{`
        .arabic-text {
          font-family: 'Amiri', 'Arabic UI Text', serif;
          line-height: 2.2;
        }
        
        .verse-container {
          background-color: rgba(59, 130, 246, 0.1);
          border-left: 4px solid #3b82f6;
        }
        
        .hadith-container {
          background-color: rgba(34, 197, 94, 0.1);
          border-left: 4px solid #22c55e;
        }
        
        .quote-container {
          background-color: rgba(245, 158, 11, 0.1);
          border-left: 4px solid #f59e0b;
        }
      `}</style>
    </div>
  );
}

export default DeliveryMode;