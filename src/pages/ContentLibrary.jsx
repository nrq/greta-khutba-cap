import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import SafeIcon from '../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiSearch, FiBook, FiStar, FiQuote, FiPlus, FiX } = FiIcons;

function ContentLibrary() {
  const { state, actions } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('quran');
  const [showAddForm, setShowAddForm] = useState(false);
  const searchInputRef = useRef(null);

  // Form state for adding new content
  const [newContent, setNewContent] = useState({
    quran: { surah: '', verse: '', arabic: '', translation: '' },
    hadith: { arabic: '', translation: '', source: '', grade: 'Sahih', reference: '' },
    quotes: { text: '', author: '', source: '' }
  });

  // Initialize search results when component mounts
  useEffect(() => {
    if (!state.searchResults[activeTab].length && !state.isSearching) {
      actions.searchContent('');
    }
  }, [activeTab]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    actions.searchContent(query);
  };

  const handleAddContent = () => {
    const contentType = activeTab;
    actions.addUserContent(contentType, newContent[contentType]);
    
    // Reset form
    setNewContent({
      ...newContent,
      [contentType]: contentType === 'quran' 
        ? { surah: '', verse: '', arabic: '', translation: '' }
        : contentType === 'hadith'
          ? { arabic: '', translation: '', source: '', grade: 'Sahih', reference: '' }
          : { text: '', author: '', source: '' }
    });
    
    // Close form
    setShowAddForm(false);
    
    // Refresh search results
    actions.searchContent(searchQuery);
  };

  const handleInputChange = (e, type, field) => {
    setNewContent({
      ...newContent,
      [type]: {
        ...newContent[type],
        [field]: e.target.value
      }
    });
  };

  const tabs = [
    { id: 'quran', label: 'Quran', icon: FiBook },
    { id: 'hadith', label: 'Hadith', icon: FiStar },
    { id: 'quotes', label: 'Quotes', icon: FiQuote }
  ];

  // Focus search input when tab changes
  useEffect(() => {
    if (searchInputRef.current) {
      setTimeout(() => searchInputRef.current.focus(), 300);
    }
  }, [activeTab]);

  return (
    <div className="p-4 md:p-6 max-w-7xl mx-auto h-full overflow-y-auto mobile-scroll min-h-screen pb-20">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="mb-6 md:mb-8"
      >
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
          Content Library
        </h1>
        <p className="text-lg md:text-xl text-gray-600">
          Access Quran verses, Hadith, and inspirational quotes for your Khutbah
        </p>
      </motion.div>

      {/* Search Bar */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="mb-6 md:mb-8"
      >
        <div className="relative max-w-2xl">
          <SafeIcon icon={FiSearch} className="absolute left-4 top-1/2 transform -translate-y-1/2 w-6 h-6 text-gray-400" />
          <input
            ref={searchInputRef}
            type="text"
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder="Search for topics, verses, or themes..."
            className="w-full pl-12 pr-4 py-4 text-lg border-2 border-gray-300 rounded-xl focus:ring-4 focus:ring-primary-500 focus:border-primary-500 outline-none"
          />
        </div>
      </motion.div>

      {/* Tabs */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="mb-6 md:mb-8"
      >
        <div className="flex border-b-2 border-gray-200">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-3 px-6 py-4 text-lg font-medium border-b-2 transition-colors touch-active ${
                activeTab === tab.id
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-gray-600 hover:text-gray-900'
              }`}
            >
              <SafeIcon icon={tab.icon} className="w-6 h-6" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>
      </motion.div>

      {/* Content */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="space-y-6"
      >
        {state.isSearching ? (
          <div className="text-center py-12">
            <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full mx-auto mb-6"></div>
            <p className="text-xl text-gray-600">Searching...</p>
          </div>
        ) : showAddForm ? (
          <AddContentForm
            type={activeTab}
            content={newContent[activeTab]}
            onChange={(field, value) => handleInputChange({ target: { value }}, activeTab, field)}
            onSubmit={handleAddContent}
            onCancel={() => setShowAddForm(false)}
          />
        ) : (
          <>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-900">
                {searchQuery ? `Results for "${searchQuery}"` : 'Browse Content'}
              </h2>
              <button
                onClick={() => setShowAddForm(true)}
                className="flex items-center space-x-2 px-6 py-3 bg-primary-600 text-white text-lg rounded-xl hover:bg-primary-700 transition-colors touch-active"
              >
                <SafeIcon icon={FiPlus} className="w-5 h-5" />
                <span>Add New</span>
              </button>
            </div>
            
            <ContentResults
              results={state.searchResults[activeTab] || []}
              type={activeTab}
              hasSearched={true}
            />
          </>
        )}
      </motion.div>
    </div>
  );
}

function ContentResults({ results, type, hasSearched }) {
  if (results.length === 0) {
    return (
      <div className="text-center py-16">
        <SafeIcon icon={FiSearch} className="w-20 h-20 text-gray-300 mx-auto mb-6" />
        {hasSearched ? (
          <>
            <p className="text-xl text-gray-600 mb-2">No results found</p>
            <p className="text-lg text-gray-500">Try different keywords or add new content</p>
          </>
        ) : (
          <>
            <p className="text-xl text-gray-600 mb-2">Search for topics to find relevant content</p>
            <p className="text-lg text-gray-500">Try searching for "patience", "gratitude", or "justice"</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {results.map((item) => (
        <ContentCard
          key={item.id}
          item={item}
          type={type}
        />
      ))}
    </div>
  );
}

function ContentCard({ item, type }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-white rounded-xl p-6 border-2 border-gray-200 hover:border-primary-300 hover:shadow-lg transition-all duration-300"
    >
      {type === 'quran' && (
        <>
          <div className="text-right mb-4 font-arabic text-2xl leading-relaxed" dir="rtl">
            {item.arabic}
          </div>
          <div className="text-gray-700 italic mb-4 text-lg">"{item.translation}"</div>
          <div className="flex items-center justify-between">
            <span className="text-lg text-gray-600 font-medium">{item.surah} {item.verse}</span>
          </div>
        </>
      )}

      {type === 'hadith' && (
        <>
          <div className="text-right mb-4 font-arabic text-2xl leading-relaxed" dir="rtl">
            {item.arabic}
          </div>
          <div className="text-gray-700 italic mb-4 text-lg">"{item.translation}"</div>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <span className="text-lg text-gray-600 font-medium">{item.source}</span>
              <span className={`px-3 py-1 text-sm rounded-full font-medium ${
                item.grade === 'Sahih' ? 'bg-green-100 text-green-800' :
                item.grade === 'Hasan' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {item.grade}
              </span>
            </div>
          </div>
        </>
      )}

      {type === 'quotes' && (
        <>
          <div className="text-gray-700 italic mb-4 text-lg">"{item.text}"</div>
          <div className="flex items-center justify-between">
            <span className="text-lg text-gray-600 font-medium">— {item.author}</span>
          </div>
        </>
      )}
    </motion.div>
  );
}

function AddContentForm({ type, content, onChange, onSubmit, onCancel }) {
  const isFormValid = () => {
    if (type === 'quran') {
      return content.surah && content.verse && content.arabic && content.translation;
    } else if (type === 'hadith') {
      return content.arabic && content.translation && content.source && content.grade;
    } else {
      return content.text && content.author;
    }
  };

  return (
    <div className="bg-white rounded-xl p-8 border-2 border-gray-200">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-2xl font-bold">Add New {type === 'quran' ? 'Verse' : type === 'hadith' ? 'Hadith' : 'Quote'}</h3>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700 touch-active p-2" type="button">
          <SafeIcon icon={FiX} className="w-6 h-6" />
        </button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-6">
        {type === 'quran' && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">Surah</label>
                <input
                  type="text"
                  value={content.surah}
                  onChange={(e) => onChange('surah', e.target.value)}
                  placeholder="e.g., Al-Baqarah"
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">Verse Number</label>
                <input
                  type="text"
                  value={content.verse}
                  onChange={(e) => onChange('verse', e.target.value)}
                  placeholder="e.g., 255"
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500"
                />
              </div>
            </div>
            <div>
              <label className="block text-lg font-medium text-gray-700 mb-2">Arabic Text</label>
              <textarea
                value={content.arabic}
                onChange={(e) => onChange('arabic', e.target.value)}
                placeholder="Enter Arabic text"
                dir="rtl"
                className="w-full px-4 py-3 text-2xl border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500 font-arabic"
                rows={4}
              />
            </div>
            <div>
              <label className="block text-lg font-medium text-gray-700 mb-2">Translation</label>
              <textarea
                value={content.translation}
                onChange={(e) => onChange('translation', e.target.value)}
                placeholder="Enter English translation"
                className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500"
                rows={4}
              />
            </div>
          </>
        )}

        {type === 'hadith' && (
          <>
            <div>
              <label className="block text-lg font-medium text-gray-700 mb-2">Arabic Text</label>
              <textarea
                value={content.arabic}
                onChange={(e) => onChange('arabic', e.target.value)}
                placeholder="Enter Arabic text"
                dir="rtl"
                className="w-full px-4 py-3 text-2xl border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500 font-arabic"
                rows={4}
              />
            </div>
            <div>
              <label className="block text-lg font-medium text-gray-700 mb-2">Translation</label>
              <textarea
                value={content.translation}
                onChange={(e) => onChange('translation', e.target.value)}
                placeholder="Enter English translation"
                className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500"
                rows={4}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">Source</label>
                <input
                  type="text"
                  value={content.source}
                  onChange={(e) => onChange('source', e.target.value)}
                  placeholder="e.g., Sahih al-Bukhari"
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">Grade</label>
                <select
                  value={content.grade}
                  onChange={(e) => onChange('grade', e.target.value)}
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500"
                >
                  <option value="Sahih">Sahih</option>
                  <option value="Hasan">Hasan</option>
                  <option value="Da'if">Da'if</option>
                </select>
              </div>
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">Reference</label>
                <input
                  type="text"
                  value={content.reference}
                  onChange={(e) => onChange('reference', e.target.value)}
                  placeholder="e.g., 1234"
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500"
                />
              </div>
            </div>
          </>
        )}

        {type === 'quotes' && (
          <>
            <div>
              <label className="block text-lg font-medium text-gray-700 mb-2">Quote Text</label>
              <textarea
                value={content.text}
                onChange={(e) => onChange('text', e.target.value)}
                placeholder="Enter quote text"
                className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500"
                rows={4}
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">Author</label>
                <input
                  type="text"
                  value={content.author}
                  onChange={(e) => onChange('author', e.target.value)}
                  placeholder="e.g., Ibn Taymiyyah"
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500"
                />
              </div>
              <div>
                <label className="block text-lg font-medium text-gray-700 mb-2">Source (Optional)</label>
                <input
                  type="text"
                  value={content.source}
                  onChange={(e) => onChange('source', e.target.value)}
                  placeholder="e.g., Majmu' al-Fatawa"
                  className="w-full px-4 py-3 text-lg border-2 border-gray-300 rounded-lg focus:outline-none focus:ring-4 focus:ring-primary-500"
                />
              </div>
            </div>
          </>
        )}

        <div className="flex justify-end space-x-4 pt-6">
          <button
            type="button"
            onClick={onCancel}
            className="px-6 py-3 border-2 border-gray-300 rounded-lg text-lg text-gray-700 hover:bg-gray-50 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!isFormValid()}
            className={`px-6 py-3 rounded-lg text-lg text-white transition-colors ${
              isFormValid() ? 'bg-primary-600 hover:bg-primary-700' : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            Add to Library
          </button>
        </div>
      </form>
    </div>
  );
}

export default ContentLibrary;
