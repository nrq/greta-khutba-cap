import React, { useState, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useApp } from '../../context/AppContext';
import SafeIcon from '../../common/SafeIcon';
import * as FiIcons from 'react-icons/fi';

const { FiSearch, FiX, FiBook, FiStar, FiQuote, FiPlus } = FiIcons;

function ContentLibrary({ isOpen, onClose, onInsert, isMobile = false }) {
  const { state, actions } = useApp();
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('quran');
  const [showAddForm, setShowAddForm] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // { id, type }
  const searchInputRef = useRef(null);

  // Form state for adding new content
  const [newContent, setNewContent] = useState({
    quran: { surah: '', verse: '', arabic: '', translation: '' },
    hadith: { arabic: '', translation: '', source: '', grade: 'Sahih', reference: '' },
    quotes: { text: '', author: '', source: '' }
  });

  // Initialize search results when library opens
  useEffect(() => {
    if (isOpen && !state.searchResults[activeTab].length && !state.isSearching) {
      actions.searchContent('');
    }
  }, [isOpen, activeTab]);

  const handleSearch = (query) => {
    setSearchQuery(query);
    actions.searchContent(query);
  };

  const resetFormForType = (contentType) => (
    contentType === 'quran'
      ? { surah: '', verse: '', arabic: '', translation: '' }
      : contentType === 'hadith'
        ? { arabic: '', translation: '', source: '', grade: 'Sahih', reference: '' }
        : { text: '', author: '', source: '' }
  );

  const handleSubmitContent = () => {
    const contentType = activeTab;
    if (editTarget) {
      actions.updateUserContent(contentType, editTarget.id, newContent[contentType]);
    } else {
      actions.addUserContent(contentType, newContent[contentType]);
    }

    // Reset form
    setNewContent({
      ...newContent,
      [contentType]: resetFormForType(contentType)
    });

    setEditTarget(null);
    setShowAddForm(false);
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

  const handleEditContent = (item, type) => {
    setActiveTab(type);
    // Prefill form
    const prefill = type === 'quran'
      ? { surah: item.surah || '', verse: item.verse || '', arabic: item.arabic || '', translation: item.translation || '' }
      : type === 'hadith'
        ? { arabic: item.arabic || '', translation: item.translation || '', source: item.source || '', grade: item.grade || 'Sahih', reference: item.reference || '' }
        : { text: item.text || '', author: item.author || '', source: item.source || '' };
    setNewContent({ ...newContent, [type]: prefill });
    setEditTarget({ id: item.id, type });
    setShowAddForm(true);
  };

  const handleDeleteContent = (item, type) => {
    actions.deleteUserContent(type, item.id);
    actions.searchContent(searchQuery);
  };

  // Handle content insertion
  const handleInsertContent = (item, type) => {
    onInsert(item, type);
    // Optional: close the library after insertion
    // onClose();
  };

  const tabs = [
    { id: 'quran', label: 'Quran', icon: FiBook },
    { id: 'hadith', label: 'Hadith', icon: FiStar },
    { id: 'quotes', label: 'Quotes', icon: FiQuote }
  ];

  // Focus search input when tab changes
  React.useEffect(() => {
    if (isOpen && searchInputRef.current) {
      setTimeout(() => searchInputRef.current.focus(), 300);
    }
  }, [isOpen, activeTab]);

  if (isMobile) {
    return (
      <AnimatePresence>
        {isOpen && (
          <>
            {/* Mobile Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="fixed inset-0 bg-black bg-opacity-50 z-40"
              onClick={onClose}
            />
            
            {/* Mobile Content Library */}
            <motion.div
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 300 }}
              className="fixed bottom-0 left-0 right-0 bg-white rounded-t-2xl z-50 flex flex-col"
              style={{ maxHeight: '90vh' }}
            >
              {/* Mobile Header */}
              <div className="p-4 border-b border-gray-200">
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-lg font-bold text-gray-900">Content Library</h2>
                  <button
                    onClick={onClose}
                    className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg touch-active"
                    type="button"
                  >
                    <SafeIcon icon={FiX} className="w-5 h-5" />
                  </button>
                </div>

                {/* Search */}
                <div className="relative">
                  <SafeIcon icon={FiSearch} className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => handleSearch(e.target.value)}
                    placeholder="Search topics"
                    className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none text-base"
                  />
                </div>
              </div>

              {/* Mobile Tabs */}
              <div className="border-b border-gray-200">
                <div className="flex">
                  {tabs.map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors touch-active ${
                        activeTab === tab.id
                          ? 'border-primary-500 text-primary-600'
                          : 'border-transparent text-gray-600 hover:text-gray-900'
                      }`}
                      type="button"
                    >
                      <SafeIcon icon={tab.icon} className="w-4 h-4" />
                      <span>{tab.label}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Mobile Content */}
              <div className="flex-1 overflow-y-auto mobile-scroll">
                {state.isSearching ? (
                  <div className="p-6 text-center">
                    <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-gray-600">Searching...</p>
                  </div>
                ) : showAddForm ? (
                  <AddContentForm
                    type={activeTab}
                    content={newContent[activeTab]}
                    onChange={(field, value) => handleInputChange({ target: { value }}, activeTab, field)}
                    onSubmit={handleSubmitContent}
                    onCancel={() => { setShowAddForm(false); setEditTarget(null); }}
                    isEditing={!!editTarget}
                    isMobile={true}
                  />
                ) : (
                  <div className="p-4">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="text-sm font-medium text-gray-700">
                        {searchQuery ? `Results for "${searchQuery}"` : 'Browse Content'}
                      </h3>
                      <button
                        onClick={() => setShowAddForm(true)}
                        className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded hover:bg-gray-200 transition-colors touch-active"
                        type="button"
                      >
                        <SafeIcon icon={FiPlus} className="w-3 h-3" />
                        <span>Add</span>
                      </button>
                    </div>
                    
                     <ContentResults
                      results={state.searchResults[activeTab] || []}
                      type={activeTab}
                       onInsert={handleInsertContent}
                       onEdit={handleEditContent}
                       onDelete={handleDeleteContent}
                      hasSearched={true}
                      isMobile={true}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    );
  }

  // Desktop version
  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 120 }}
          className="w-96 bg-white border-l border-gray-200 flex flex-col h-full"
        >
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-xl font-bold text-gray-900">Content Library</h2>
              <button
                onClick={onClose}
                className="p-2 text-gray-500 hover:text-gray-700 hover:bg-gray-100 rounded-lg"
                type="button"
              >
                <SafeIcon icon={FiX} className="w-5 h-5" />
              </button>
            </div>

            {/* Search */}
            <div className="relative">
              <SafeIcon icon={FiSearch} className="absolute left-3 top-3 w-4 h-4 text-gray-400" />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => handleSearch(e.target.value)}
                placeholder="Search topics (e.g., patience, gratitude)"
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500 outline-none"
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="border-b border-gray-200">
            <div className="flex">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === tab.id
                      ? 'border-primary-500 text-primary-600'
                      : 'border-transparent text-gray-600 hover:text-gray-900'
                  }`}
                  type="button"
                >
                  <SafeIcon icon={tab.icon} className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto">
            {state.isSearching ? (
              <div className="p-6 text-center">
                <div className="animate-spin w-8 h-8 border-2 border-primary-500 border-t-transparent rounded-full mx-auto mb-4"></div>
                <p className="text-gray-600">Searching...</p>
              </div>
            ) : showAddForm ? (
              <AddContentForm 
                type={activeTab}
                content={newContent[activeTab]}
                onChange={(field, value) => handleInputChange({ target: { value }}, activeTab, field)}
                onSubmit={handleSubmitContent}
                onCancel={() => setShowAddForm(false)}
              />
            ) : (
              <div className="p-4">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-sm font-medium text-gray-700">
                    {searchQuery ? `Results for "${searchQuery}"` : 'Browse Content'}
                  </h3>
                  <button
                    onClick={() => setShowAddForm(true)}
                    className="flex items-center space-x-1 px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded hover:bg-gray-200 transition-colors"
                    type="button"
                  >
                    <SafeIcon icon={FiPlus} className="w-3 h-3" />
                    <span>Add New</span>
                  </button>
                </div>
                
                 <ContentResults
                  results={state.searchResults[activeTab] || []}
                  type={activeTab}
                   onInsert={handleInsertContent}
                   onEdit={handleEditContent}
                   onDelete={handleDeleteContent}
                  hasSearched={true}
                />
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

function ContentResults({ results, type, onInsert, onEdit, onDelete, hasSearched, isMobile = false }) {
  if (results.length === 0) {
    return (
      <div className="text-center py-6">
        <SafeIcon icon={FiSearch} className="w-12 h-12 text-gray-300 mx-auto mb-4" />
        {hasSearched ? (
          <>
            <p className="text-gray-600">No results found</p>
            <p className="text-sm text-gray-500 mt-2">Try different keywords or add new content</p>
          </>
        ) : (
          <>
            <p className="text-gray-600">Search for topics to find relevant content</p>
            <p className="text-sm text-gray-500 mt-2">Try searching for "patience", "gratitude", or "justice"</p>
          </>
        )}
      </div>
    );
  }

  return (
    <div className={`space-y-${isMobile ? '3' : '4'}`}>
      {results.map((item) => (
        <ContentCard
          key={item.id}
          item={item}
          type={type}
          onInsert={() => onInsert(item, type === 'quran' ? 'verse' : type === 'hadith' ? 'hadith' : 'quote')}
          isMobile={isMobile}
        />
      ))}
    </div>
  );
}

function ContentCard({ item, type, onInsert, onEdit, onDelete, isMobile = false }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className={`bg-gray-50 rounded-lg ${isMobile ? 'p-3' : 'p-4'} hover:bg-gray-100 transition-colors touch-active`}
    >
      {type === 'quran' && (
        <>
          <div className={`text-right mb-2 font-arabic ${isMobile ? 'text-base' : 'text-lg'} leading-relaxed`} dir="rtl">
            {item.arabic}
          </div>
          <div className={`text-gray-700 italic mb-2 ${isMobile ? 'text-sm' : ''}`}>"{item.translation}"</div>
          <div className="flex items-center justify-between">
            <span className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-600`}>{item.surah} {item.verse}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={onInsert}
                className={`flex items-center space-x-1 px-3 py-1 bg-primary-600 text-white ${isMobile ? 'text-xs' : 'text-sm'} rounded hover:bg-primary-700 transition-colors touch-active`}
                type="button"
              >
                <SafeIcon icon={FiPlus} className="w-3 h-3" />
                <span>Insert</span>
              </button>
              {item.__isUser && (
                <>
                  <button onClick={() => onEdit(item, 'quran')} className={`px-2 py-1 ${isMobile ? 'text-xs' : 'text-sm'} rounded border border-gray-300 hover:bg-gray-100`}>Edit</button>
                  <button onClick={() => onDelete(item, 'quran')} className={`px-2 py-1 ${isMobile ? 'text-xs' : 'text-sm'} rounded border border-red-300 text-red-700 hover:bg-red-50`}>Delete</button>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {type === 'hadith' && (
        <>
          <div className={`text-right mb-2 font-arabic ${isMobile ? 'text-base' : 'text-lg'} leading-relaxed`} dir="rtl">
            {item.arabic}
          </div>
          <div className={`text-gray-700 italic mb-2 ${isMobile ? 'text-sm' : ''}`}>"{item.translation}"</div>
          <div className={`flex items-center justify-between ${isMobile ? 'flex-wrap gap-2' : ''}`}>
            <div className="flex items-center space-x-2">
              <span className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-600`}>{item.source}</span>
              <span className={`px-2 py-1 text-xs rounded ${
                item.grade === 'Sahih' ? 'bg-green-100 text-green-800' :
                item.grade === 'Hasan' ? 'bg-yellow-100 text-yellow-800' :
                'bg-red-100 text-red-800'
              }`}>
                {item.grade}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={onInsert}
                className={`flex items-center space-x-1 px-3 py-1 bg-primary-600 text-white ${isMobile ? 'text-xs' : 'text-sm'} rounded hover:bg-primary-700 transition-colors touch-active`}
                type="button"
              >
                <SafeIcon icon={FiPlus} className="w-3 h-3" />
                <span>Insert</span>
              </button>
              {item.__isUser && (
                <>
                  <button onClick={() => onEdit(item, 'hadith')} className={`px-2 py-1 ${isMobile ? 'text-xs' : 'text-sm'} rounded border border-gray-300 hover:bg-gray-100`}>Edit</button>
                  <button onClick={() => onDelete(item, 'hadith')} className={`px-2 py-1 ${isMobile ? 'text-xs' : 'text-sm'} rounded border border-red-300 text-red-700 hover:bg-red-50`}>Delete</button>
                </>
              )}
            </div>
          </div>
        </>
      )}

      {type === 'quotes' && (
        <>
          <div className={`text-gray-700 italic mb-2 ${isMobile ? 'text-sm' : ''}`}>"{item.text}"</div>
          <div className="flex items-center justify-between">
            <span className={`${isMobile ? 'text-xs' : 'text-sm'} text-gray-600`}>— {item.author}</span>
            <div className="flex items-center gap-2">
              <button
                onClick={onInsert}
                className={`flex items-center space-x-1 px-3 py-1 bg-primary-600 text-white ${isMobile ? 'text-xs' : 'text-sm'} rounded hover:bg-primary-700 transition-colors touch-active`}
                type="button"
              >
                <SafeIcon icon={FiPlus} className="w-3 h-3" />
                <span>Insert</span>
              </button>
              {item.__isUser && (
                <>
                  <button onClick={() => onEdit(item, 'quotes')} className={`px-2 py-1 ${isMobile ? 'text-xs' : 'text-sm'} rounded border border-gray-300 hover:bg-gray-100`}>Edit</button>
                  <button onClick={() => onDelete(item, 'quotes')} className={`px-2 py-1 ${isMobile ? 'text-xs' : 'text-sm'} rounded border border-red-300 text-red-700 hover:bg-red-50`}>Delete</button>
                </>
              )}
            </div>
          </div>
        </>
      )}
    </motion.div>
  );
}

function AddContentForm({ type, content, onChange, onSubmit, onCancel, isEditing = false, isMobile = false }) {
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
    <div className={`${isMobile ? 'p-4' : 'p-6'}`}>
      <div className="flex items-center justify-between mb-4">
        <h3 className={`${isMobile ? 'text-base' : 'text-lg'} font-medium`}>{isEditing ? 'Edit' : 'Add New'} {type === 'quran' ? 'Verse' : type === 'hadith' ? 'Hadith' : 'Quote'}</h3>
        <button onClick={onCancel} className="text-gray-500 hover:text-gray-700 touch-active" type="button">
          <SafeIcon icon={FiX} className="w-5 h-5" />
        </button>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); onSubmit(); }} className="space-y-4">
        {type === 'quran' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Surah</label>
              <input
                type="text"
                value={content.surah}
                onChange={(e) => onChange('surah', e.target.value)}
                placeholder="e.g., Al-Baqarah"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Verse Number</label>
              <input
                type="text"
                value={content.verse}
                onChange={(e) => onChange('verse', e.target.value)}
                placeholder="e.g., 255"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Arabic Text</label>
              <textarea
                value={content.arabic}
                onChange={(e) => onChange('arabic', e.target.value)}
                placeholder="Enter Arabic text"
                dir="rtl"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-arabic"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Translation</label>
              <textarea
                value={content.translation}
                onChange={(e) => onChange('translation', e.target.value)}
                placeholder="Enter English translation"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={3}
              />
            </div>
          </>
        )}

        {type === 'hadith' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Arabic Text</label>
              <textarea
                value={content.arabic}
                onChange={(e) => onChange('arabic', e.target.value)}
                placeholder="Enter Arabic text"
                dir="rtl"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500 font-arabic"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Translation</label>
              <textarea
                value={content.translation}
                onChange={(e) => onChange('translation', e.target.value)}
                placeholder="Enter English translation"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Source</label>
              <input
                type="text"
                value={content.source}
                onChange={(e) => onChange('source', e.target.value)}
                placeholder="e.g., Sahih al-Bukhari"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Grade</label>
              <select
                value={content.grade}
                onChange={(e) => onChange('grade', e.target.value)}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="Sahih">Sahih</option>
                <option value="Hasan">Hasan</option>
                <option value="Da'if">Da'if</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Reference Number</label>
              <input
                type="text"
                value={content.reference}
                onChange={(e) => onChange('reference', e.target.value)}
                placeholder="e.g., 1234"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </>
        )}

        {type === 'quotes' && (
          <>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Quote Text</label>
              <textarea
                value={content.text}
                onChange={(e) => onChange('text', e.target.value)}
                placeholder="Enter quote text"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
                rows={3}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
              <input
                type="text"
                value={content.author}
                onChange={(e) => onChange('author', e.target.value)}
                placeholder="e.g., Ibn Taymiyyah"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Source (Optional)</label>
              <input
                type="text"
                value={content.source}
                onChange={(e) => onChange('source', e.target.value)}
                placeholder="e.g., Majmu' al-Fatawa"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </>
        )}

        <div className="flex justify-end space-x-2 pt-2">
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={!isFormValid()}
            className={`px-4 py-2 rounded-md text-white ${
              isFormValid() ? 'bg-primary-600 hover:bg-primary-700' : 'bg-gray-400 cursor-not-allowed'
            }`}
          >
            {isEditing ? 'Save Changes' : 'Add to Library'}
          </button>
        </div>
      </form>
    </div>
  );
}

export default ContentLibrary;