import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useApp } from '../context/AppContext';
import ContentLibrary from '../components/Builder/ContentLibrary';
import RichTextEditor from '../components/Builder/RichTextEditor';
import BuilderToolbar from '../components/Builder/BuilderToolbar';
import MobileBuilderToolbar from '../components/Builder/MobileBuilderToolbar';

function KhutbahBuilder() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { state, actions } = useApp();
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [editorContent, setEditorContent] = useState('');
  const [title, setTitle] = useState('');
  const editorRef = useRef(null);
  const [editorInitialized, setEditorInitialized] = useState(false);
  const [isMobile, setIsMobile] = useState(false);

  // Check if mobile
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  useEffect(() => {
    // Load existing khutbah or create a new one if needed
    if (id && state.khutbahs.length > 0) {
      const khutbah = state.khutbahs.find(k => k.id === id);
      if (khutbah) {
        setTitle(khutbah.title || 'Untitled Khutbah');
        setEditorContent(khutbah.content || '');
        actions.setCurrentKhutbah(khutbah);
        setEditorInitialized(true);
      } else {
        // Handle case where ID doesn't exist
        navigate('/builder', { replace: true });
      }
    } else if (!id && state.currentKhutbah) {
      setTitle(state.currentKhutbah.title || 'Untitled Khutbah');
      setEditorContent(state.currentKhutbah.content || '');
      navigate(`/builder/${state.currentKhutbah.id}`, { replace: true });
      setEditorInitialized(true);
    } else if (!id && !state.currentKhutbah && state.khutbahs.length === 0) {
      // Create a new khutbah only if there's no current khutbah and no khutbahs exist
      const newKhutbah = {
        title: 'Untitled Khutbah',
        content: ''
      };
      actions.createKhutbah(newKhutbah);
      setTitle(newKhutbah.title);
      setEditorContent(newKhutbah.content);
      setEditorInitialized(true);
    }
  }, [id, state.khutbahs.length, state.currentKhutbah?.id]); // Remove actions and navigate from dependencies

  // Focus editor when component mounts and editor is initialized
  useEffect(() => {
    if (editorInitialized && editorRef.current) {
      const timer = setTimeout(() => {
        if (editorRef.current) {
          editorRef.current.focus();
        }
      }, 300);
      
      return () => clearTimeout(timer);
    }
  }, [editorInitialized]);

  const handleSave = useCallback(() => {
    if (state.currentKhutbah) {
      // Get the current content directly from the editor ref to ensure it's up to date
      const currentContent = editorRef.current ? editorRef.current.getContent() : editorContent;
      
      actions.updateKhutbah(state.currentKhutbah.id, {
        title,
        content: currentContent,
        estimatedTime: calculateReadingTime(currentContent)
      });
    }
  }, [state.currentKhutbah, title, editorContent, actions]);

  const handleTitleChange = (newTitle) => {
    setTitle(newTitle);
    if (state.currentKhutbah) {
      actions.updateKhutbah(state.currentKhutbah.id, { 
        title: newTitle,
        updatedAt: new Date().toISOString()
      });
    }
  };

  const calculateReadingTime = useCallback((content) => {
    const wordsPerMinute = 150;
    const text = content.replace(/<[^>]*>/g, '');
    const wordCount = text.split(/\s+/).length;
    return Math.max(1, Math.round(wordCount / wordsPerMinute));
  }, []);

  const insertContent = (content, type) => {
    if (editorRef.current) {
      editorRef.current.insertContent(content, type);
    }
  };

  // Auto-save feature
  useEffect(() => {
    if (!state.currentKhutbah || !editorContent) {
      return;
    }
    
    const autoSaveInterval = setInterval(() => {
      handleSave();
    }, 30000); // Auto-save every 30 seconds

    return () => clearInterval(autoSaveInterval);
  }, [handleSave, state.currentKhutbah?.id, editorContent]); // Use currentKhutbah.id instead of the whole object

  // Handle content change from editor
  const handleEditorChange = (newContent) => {
    setEditorContent(newContent);
  };

  return (
    <div className="flex h-full">
      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col h-full">
        {isMobile ? (
          <MobileBuilderToolbar
            title={title}
            onTitleChange={handleTitleChange}
            onSave={handleSave}
            onToggleLibrary={() => setIsLibraryOpen(!isLibraryOpen)}
            isLibraryOpen={isLibraryOpen}
            currentKhutbah={state.currentKhutbah}
          />
        ) : (
          <BuilderToolbar
            title={title}
            onTitleChange={handleTitleChange}
            onSave={handleSave}
            onToggleLibrary={() => setIsLibraryOpen(!isLibraryOpen)}
            isLibraryOpen={isLibraryOpen}
            currentKhutbah={state.currentKhutbah}
          />
        )}
        
        <div className="flex-1 p-4 md:p-6 overflow-auto mobile-scroll">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-4xl mx-auto h-full"
          >
            {editorInitialized && (
              <RichTextEditor
                ref={editorRef}
                content={editorContent}
                onChange={handleEditorChange}
                placeholder="Begin your Khutbah here..."
              />
            )}
          </motion.div>
        </div>
      </div>

      {/* Content Library Sidebar - Hidden on mobile, shown as modal */}
      {!isMobile && (
        <ContentLibrary
          isOpen={isLibraryOpen}
          onClose={() => setIsLibraryOpen(false)}
          onInsert={insertContent}
        />
      )}

      {/* Mobile Content Library Modal */}
      {isMobile && isLibraryOpen && (
        <div className="fixed inset-0 z-50">
          <ContentLibrary
            isOpen={isLibraryOpen}
            onClose={() => setIsLibraryOpen(false)}
            onInsert={insertContent}
            isMobile={true}
          />
        </div>
      )}
    </div>
  );
}

export default KhutbahBuilder;