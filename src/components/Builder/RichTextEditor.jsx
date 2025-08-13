import React, { useRef, useImperativeHandle, forwardRef, useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import DOMPurify from 'dompurify';

const RichTextEditor = forwardRef(({ content, onChange, placeholder }, ref) => {
  const editorRef = useRef(null);
  const [isFocused, setIsFocused] = useState(false);
  
  // Initialize editor when component mounts
  useEffect(() => {
    if (editorRef.current) {
      // Set initial content and make sure it's editable
      if (content) {
        editorRef.current.innerHTML = DOMPurify.sanitize(content);
      }
      editorRef.current.setAttribute('contenteditable', 'true');
    }
  }, []);

  // Re-apply content if it changes externally
  useEffect(() => {
    if (editorRef.current && content !== editorRef.current.innerHTML) {
      const selection = window.getSelection();
      const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
      const isEditorFocused = document.activeElement === editorRef.current;
      
      // Only update content if the editor doesn't have focus to avoid cursor jumping
      if (!isEditorFocused) {
        editorRef.current.innerHTML = DOMPurify.sanitize(content);
      }
    }
  }, [content]);

  useImperativeHandle(ref, () => ({
    insertContent: (newContent, type) => {
      if (editorRef.current) {
        const selection = window.getSelection();
        const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
        
        let formattedContent = '';
        
        if (type === 'verse') {
          formattedContent = `
            <div class="verse-container my-4 p-4 bg-blue-50 border-l-4 border-blue-400 rounded-r-lg">
              <div class="arabic-text text-lg font-arabic text-right mb-2" dir="rtl">${newContent.arabic}</div>
              <div class="translation text-gray-700 italic">"${newContent.translation}"</div>
              <div class="reference text-sm text-gray-600 mt-2">— ${newContent.surah} ${newContent.verse}</div>
            </div>
          `;
        } else if (type === 'hadith') {
          formattedContent = `
            <div class="hadith-container my-4 p-4 bg-green-50 border-l-4 border-green-400 rounded-r-lg">
              <div class="arabic-text text-lg font-arabic text-right mb-2" dir="rtl">${newContent.arabic}</div>
              <div class="translation text-gray-700 italic mb-2">"${newContent.translation}"</div>
              <div class="reference text-sm text-gray-600">
                <span class="font-semibold">${newContent.source}</span> 
                <span class="ml-2 px-2 py-1 bg-green-200 text-green-800 rounded text-xs">${newContent.grade}</span>
              </div>
            </div>
          `;
        } else if (type === 'quote') {
          formattedContent = `
            <div class="quote-container my-4 p-4 bg-yellow-50 border-l-4 border-yellow-400 rounded-r-lg">
              <div class="quote-text text-gray-700 italic mb-2">"${newContent.text}"</div>
              <div class="reference text-sm text-gray-600">— ${newContent.author}</div>
            </div>
          `;
        }

        // Sanitize content to prevent XSS
        formattedContent = DOMPurify.sanitize(formattedContent);

        // Focus the editor first to ensure we can insert content
        editorRef.current.focus();
        
        // If there's a valid selection within the editor, use that
        if (range && editorRef.current.contains(range.startContainer)) {
          range.deleteContents();
          const tempDiv = document.createElement('div');
          tempDiv.innerHTML = formattedContent;
          const fragment = document.createDocumentFragment();
          while (tempDiv.firstChild) {
            fragment.appendChild(tempDiv.firstChild);
          }
          range.insertNode(fragment);
          
          // Move cursor to end of inserted content
          selection.removeAllRanges();
          const newRange = document.createRange();
          newRange.setStartAfter(fragment);
          newRange.collapse(true);
          selection.addRange(newRange);
        } else {
          // If no valid selection, append at the end
          const existingContent = editorRef.current.innerHTML;
          editorRef.current.innerHTML = existingContent + formattedContent;
          
          // Move cursor to end
          const range = document.createRange();
          range.selectNodeContents(editorRef.current);
          range.collapse(false);
          selection.removeAllRanges();
          selection.addRange(range);
        }
        
        // Trigger onChange to save the content
        handleInput();
      }
    },
    
    focus: () => {
      if (editorRef.current) {
        editorRef.current.focus();
        
        // Place cursor at the end
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(editorRef.current);
        range.collapse(false);
        selection.removeAllRanges();
        selection.addRange(range);
      }
    },
    
    getContent: () => {
      return editorRef.current ? editorRef.current.innerHTML : '';
    }
  }));

  const handleInput = () => {
    if (editorRef.current) {
      const newContent = editorRef.current.innerHTML;
      onChange(newContent);
    }
  };

  const handleKeyDown = (e) => {
    // Handle tab for indentation
    if (e.key === 'Tab') {
      e.preventDefault();
      document.execCommand('insertHTML', false, '&nbsp;&nbsp;&nbsp;&nbsp;');
      handleInput();
    }
  };
  
  const handleFocus = () => {
    setIsFocused(true);
  };
  
  const handleBlur = () => {
    setIsFocused(false);
  };

  const handleFormatText = (command, value = null) => {
    // Make sure editor is focused first
    editorRef.current.focus();
    document.execCommand(command, false, value);
    handleInput();
  };

  const handleRTLToggle = () => {
    if (editorRef.current) {
      // Make sure editor is focused first
      editorRef.current.focus();
      
      const selection = window.getSelection();
      const range = selection.rangeCount > 0 ? selection.getRangeAt(0) : null;
      
      if (range) {
        // Get the current node or its parent if it's a text node
        let currentElement = range.startContainer;
        if (currentElement.nodeType === 3) { // Text node
          currentElement = currentElement.parentNode;
        }
        
        // Check if we need to wrap the selection in a new div
        let targetElement = currentElement;
        
        // If the current element is not a block-level element, we need to create one
        if (currentElement === editorRef.current || 
            !['DIV', 'P', 'BLOCKQUOTE', 'H1', 'H2', 'H3', 'H4', 'H5', 'H6'].includes(currentElement.tagName)) {
          document.execCommand('formatBlock', false, 'div');
          
          // Try to get the newly created element
          const newSelection = window.getSelection();
          const newRange = newSelection.rangeCount > 0 ? newSelection.getRangeAt(0) : null;
          if (newRange) {
            let newElement = newRange.startContainer;
            if (newElement.nodeType === 3) {
              newElement = newElement.parentNode;
            }
            targetElement = newElement;
          }
        }
        
        // Toggle dir attribute
        const currentDir = targetElement.getAttribute('dir');
        if (currentDir === 'rtl') {
          targetElement.removeAttribute('dir');
          targetElement.classList.remove('font-arabic', 'text-right');
        } else {
          targetElement.setAttribute('dir', 'rtl');
          targetElement.classList.add('font-arabic', 'text-right');
        }
        
        // Update content
        handleInput();
      }
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="bg-white rounded-xl border border-gray-200 shadow-sm min-h-[400px] md:min-h-[600px] flex flex-col h-full"
    >
      {/* Enhanced Formatting Toolbar */}
      <div className="border-b border-gray-200 p-2 md:p-3 overflow-x-auto">
        <div className="flex items-center gap-1 min-w-max">
          <button
            onClick={() => handleFormatText('bold')}
            className="px-2 py-1 text-xs md:text-sm border border-gray-300 rounded hover:bg-gray-50 touch-active"
            title="Bold"
            type="button"
          >
            <strong>B</strong>
          </button>
          <button
            onClick={() => handleFormatText('italic')}
            className="px-2 py-1 text-xs md:text-sm border border-gray-300 rounded hover:bg-gray-50 touch-active"
            title="Italic"
            type="button"
          >
            <em>I</em>
          </button>
          <button
            onClick={() => handleFormatText('underline')}
            className="px-2 py-1 text-xs md:text-sm border border-gray-300 rounded hover:bg-gray-50 touch-active"
            title="Underline"
            type="button"
          >
            <u>U</u>
          </button>
          <span className="mx-1 text-gray-300 hidden sm:inline">|</span>
          <button
            onClick={() => handleFormatText('insertUnorderedList')}
            className="px-2 py-1 text-xs md:text-sm border border-gray-300 rounded hover:bg-gray-50 touch-active"
            title="Bullet List"
            type="button"
          >
            <span className="hidden sm:inline">• List</span>
            <span className="sm:hidden">•</span>
          </button>
          <button
            onClick={() => handleFormatText('insertOrderedList')}
            className="px-2 py-1 text-xs md:text-sm border border-gray-300 rounded hover:bg-gray-50 touch-active"
            title="Numbered List"
            type="button"
          >
            <span className="hidden sm:inline">1. List</span>
            <span className="sm:hidden">1.</span>
          </button>
          <span className="mx-1 text-gray-300 hidden sm:inline">|</span>
          <button
            onClick={() => handleFormatText('formatBlock', 'h2')}
            className="px-2 py-1 text-xs md:text-sm border border-gray-300 rounded hover:bg-gray-50 touch-active"
            title="Heading"
            type="button"
          >
            H2
          </button>
          <button
            onClick={() => handleFormatText('formatBlock', 'h3')}
            className="px-2 py-1 text-xs md:text-sm border border-gray-300 rounded hover:bg-gray-50 touch-active"
            title="Subheading"
            type="button"
          >
            H3
          </button>
          <span className="mx-1 text-gray-300 hidden sm:inline">|</span>
          <button
            onClick={handleRTLToggle}
            className="px-2 py-1 text-xs md:text-sm border border-gray-300 rounded hover:bg-gray-50 font-arabic touch-active"
            title="Toggle RTL/LTR"
            type="button"
          >
            <span className="hidden sm:inline">RTL ↔ LTR</span>
            <span className="sm:hidden">ع</span>
          </button>
        </div>
      </div>

      {/* Editor Content */}
      <div
        ref={editorRef}
        contentEditable="true"
        onInput={handleInput}
        onKeyDown={handleKeyDown}
        onFocus={handleFocus}
        onBlur={handleBlur}
        className="p-4 md:p-6 flex-1 min-h-[300px] md:min-h-[500px] outline-none font-serif text-base md:text-lg leading-relaxed text-gray-900 overflow-auto mobile-scroll"
        style={{
          lineHeight: '1.8',
          fontSize: window.innerWidth < 768 ? '16px' : '18px',
          WebkitUserSelect: 'text',
          userSelect: 'text'
        }}
        data-placeholder={placeholder}
      />

      <style jsx="true">{`
        [contenteditable]:empty:before {
          content: attr(data-placeholder);
          color: #9CA3AF;
          font-style: italic;
          position: absolute;
          pointer-events: none;
        }
        
        .arabic-text {
          font-family: 'Amiri', 'Arabic UI Text', serif;
          line-height: 2;
        }
        
        .verse-container, .hadith-container, .quote-container {
          margin: 1rem 0;
        }
        
        @media (max-width: 768px) {
          .verse-container, .hadith-container, .quote-container {
            margin: 0.75rem 0;
            padding: 0.75rem;
          }
          
          .verse-container .arabic-text,
          .hadith-container .arabic-text {
            font-size: 1rem;
          }
          
          .verse-container .translation,
          .hadith-container .translation,
          .quote-container .quote-text {
            font-size: 0.875rem;
          }
          
          .verse-container .reference,
          .hadith-container .reference,
          .quote-container .reference {
            font-size: 0.75rem;
          }
        }
        
        /* Fix for focus issues */
        [contenteditable]:focus {
          outline: none;
        }
      `}</style>
    </motion.div>
  );
});

RichTextEditor.displayName = 'RichTextEditor';

export default RichTextEditor;