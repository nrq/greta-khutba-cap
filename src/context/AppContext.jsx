import React, { createContext, useContext, useReducer, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';

const AppContext = createContext();

const initialState = {
  khutbahs: [],
  currentKhutbah: null,
  contentLibrary: {
    quran: [],
    hadith: [],
    quotes: []
  },
  templates: [],
  searchResults: {
    quran: [],
    hadith: [],
    quotes: []
  },
  isSearching: false,
  userContent: {
    quran: [],
    hadith: [],
    quotes: []
  }
};

function appReducer(state, action) {
  switch (action.type) {
    case 'LOAD_DATA':
      return {
        ...state,
        khutbahs: action.payload.khutbahs || [],
        templates: action.payload.templates || [],
        userContent: action.payload.userContent || { quran: [], hadith: [], quotes: [] }
      };
    
    case 'CREATE_KHUTBAH': {
      const newKhutbah = {
        id: uuidv4(),
        title: action.payload.title || 'Untitled Khutbah',
        content: action.payload.content || '',
        tags: action.payload.tags || [],
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString(),
        estimatedTime: 0
      };
      const updatedKhutbahs = [...state.khutbahs, newKhutbah];
      localStorage.setItem('al-minbar-khutbahs', JSON.stringify(updatedKhutbahs));
      return {
        ...state,
        khutbahs: updatedKhutbahs,
        currentKhutbah: newKhutbah
      };
    }
    
    case 'UPDATE_KHUTBAH': {
      const updated = state.khutbahs.map(k => 
        k.id === action.payload.id 
          ? { 
              ...k, 
              ...action.payload.updates, 
              updatedAt: new Date().toISOString() 
            }
          : k
      );
      localStorage.setItem('al-minbar-khutbahs', JSON.stringify(updated));
      
      // Find the updated khutbah
      const updatedKhutbah = updated.find(k => k.id === action.payload.id);
      
      return {
        ...state,
        khutbahs: updated,
        currentKhutbah: action.payload.updates.currentKhutbah || updatedKhutbah || state.currentKhutbah
      };
    }
    
    case 'DELETE_KHUTBAH': {
      const filtered = state.khutbahs.filter(k => k.id !== action.payload.id);
      localStorage.setItem('al-minbar-khutbahs', JSON.stringify(filtered));
      return {
        ...state,
        khutbahs: filtered,
        currentKhutbah: state.currentKhutbah?.id === action.payload.id ? null : state.currentKhutbah
      };
    }
    
    case 'SET_CURRENT_KHUTBAH':
      return {
        ...state,
        currentKhutbah: action.payload
      };
    
    case 'SEARCH_CONTENT':
      return {
        ...state,
        isSearching: true
      };
    
    case 'SET_SEARCH_RESULTS':
      return {
        ...state,
        searchResults: action.payload,
        isSearching: false
      };

    case 'ADD_USER_CONTENT': {
      const { type, content } = action.payload;
      const newContent = {
        id: uuidv4(),
        ...content,
        createdAt: new Date().toISOString()
      };
      
      const updatedUserContent = {
        ...state.userContent,
        [type]: [...state.userContent[type], newContent]
      };
      
      localStorage.setItem('al-minbar-user-content', JSON.stringify(updatedUserContent));
      
      return {
        ...state,
        userContent: updatedUserContent
      };
    }
    
    case 'UPDATE_USER_CONTENT': {
      const { type, id, updates } = action.payload;
      const updatedTypeContent = (state.userContent[type] || []).map(item =>
        item.id === id ? { ...item, ...updates, updatedAt: new Date().toISOString() } : item
      );
      const updatedUserContent = { ...state.userContent, [type]: updatedTypeContent };
      localStorage.setItem('al-minbar-user-content', JSON.stringify(updatedUserContent));
      return { ...state, userContent: updatedUserContent };
    }
    
    case 'DELETE_USER_CONTENT': {
      const { type, id } = action.payload;
      const updatedTypeContent = (state.userContent[type] || []).filter(item => item.id !== id);
      const updatedUserContent = { ...state.userContent, [type]: updatedTypeContent };
      localStorage.setItem('al-minbar-user-content', JSON.stringify(updatedUserContent));
      return { ...state, userContent: updatedUserContent };
    }
    
    default:
      return state;
  }
}

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, initialState);

  useEffect(() => {
    // Load data from localStorage
    const savedKhutbahs = localStorage.getItem('al-minbar-khutbahs');
    const khutbahs = savedKhutbahs ? JSON.parse(savedKhutbahs) : [];
    
    const savedUserContent = localStorage.getItem('al-minbar-user-content');
    const userContent = savedUserContent ? JSON.parse(savedUserContent) : {
      quran: [],
      hadith: [],
      quotes: []
    };
    
    dispatch({
      type: 'LOAD_DATA',
      payload: { 
        khutbahs, 
        templates: getDefaultTemplates(),
        userContent
      }
    });
  }, []);

  const value = {
    state,
    dispatch,
    actions: {
      createKhutbah: (data) => dispatch({ type: 'CREATE_KHUTBAH', payload: data }),
      updateKhutbah: (id, updates) => dispatch({ type: 'UPDATE_KHUTBAH', payload: { id, updates } }),
      deleteKhutbah: (id) => dispatch({ type: 'DELETE_KHUTBAH', payload: { id } }),
      setCurrentKhutbah: (khutbah) => dispatch({ type: 'SET_CURRENT_KHUTBAH', payload: khutbah }),
      searchContent: (query) => searchContentLibrary(query, dispatch, state.userContent),
      addUserContent: (type, content) => dispatch({ type: 'ADD_USER_CONTENT', payload: { type, content } }),
      updateUserContent: (type, id, updates) => dispatch({ type: 'UPDATE_USER_CONTENT', payload: { type, id, updates } }),
      deleteUserContent: (type, id) => dispatch({ type: 'DELETE_USER_CONTENT', payload: { type, id } })
    }
  };

  return (
    <AppContext.Provider value={value}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within AppProvider');
  }
  return context;
}

function getDefaultTemplates() {
  return [
    {
      id: 'standard',
      name: 'Standard Khutbah',
      description: 'Traditional structure with Arabic opening and closing',
      content: `<div class="khutbah-section">
<h2>الخطبة الأولى - First Khutbah</h2>

<div class="arabic-text" dir="rtl">
إِنَّ الْحَمْدَ لِلَّهِ نَحْمَدُهُ وَنَسْتَعِينُهُ وَنَسْتَغْفِرُهُ، وَنَعُوذُ بِاللَّهِ مِنْ شُرُورِ أَنْفُسِنَا وَمِنْ سَيِّئَاتِ أَعْمَالِنَا، مَنْ يَهْدِهِ اللَّهُ فَلَا مُضِلَّ لَهُ، وَمَنْ يُضْلِلْ فَلَا هَادِيَ لَهُ، وَأَشْهَدُ أَنْ لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ
</div>

<p><strong>Main Topic:</strong> [Insert your main topic here]</p>

<p>[Insert your content, verses, and hadith here]</p>

<div class="arabic-text" dir="rtl">
أَقُولُ قَوْلِي هَذَا وَأَسْتَغْفِرُ اللَّهَ لِي وَلَكُمْ
</div>
</div>

<div class="khutbah-break">
<p><em>--- Jalsah (Sitting Break) ---</em></p>
</div>

<div class="khutbah-section">
<h2>الخطبة الثانية - Second Khutbah</h2>

<div class="arabic-text" dir="rtl">
الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ، وَالصَّلَاةُ وَالسَّلَامُ عَلَى سَيِّدِنَا مُحَمَّدٍ وَعَلَى آلِهِ وَصَحْبِهِ أَجْمَعِينَ
</div>

<p>[Insert second part content here]</p>

<div class="arabic-text" dir="rtl">
رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ
</div>
</div>`
    },
    {
      id: 'eid-fitr',
      name: 'Eid al-Fitr',
      description: 'Special template for Eid al-Fitr celebration',
      content: `<div class="khutbah-section">
<h2>خطبة عيد الفطر - Eid al-Fitr Khutbah</h2>

<div class="arabic-text" dir="rtl">
اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ لَا إِلَهَ إِلَّا اللَّهُ، اللَّهُ أَكْبَرُ اللَّهُ أَكْبَرُ وَلِلَّهِ الْحَمْدُ
</div>

<p><strong>Celebrating the Completion of Ramadan</strong></p>

<p>[Insert content about gratitude, lessons from Ramadan, and moving forward]</p>
</div>`
    },
    {
      id: 'social-issues',
      name: 'Social Issues',
      description: 'Template for addressing contemporary social issues',
      content: `<div class="khutbah-section">
<h2>Addressing Social Issues</h2>

<p><strong>Current Issue:</strong> [Define the issue]</p>

<p><strong>Islamic Perspective:</strong> [Quranic guidance]</p>

<p><strong>Prophetic Example:</strong> [Relevant hadith]</p>

<p><strong>Practical Steps:</strong> [Action items for the community]</p>
</div>`
    }
  ];
}

async function searchContentLibrary(query, dispatch, userContent) {
  dispatch({ type: 'SEARCH_CONTENT' });
  
  // Simulate API call - In real app, this would call actual Islamic content APIs
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Prepare search results based on query
  const searchTerms = query.toLowerCase().split(/\s+/);
  
  // Base content library
  const baseContent = {
    quran: [
      {
        id: 'q1',
        surah: 'Al-Baqarah',
        verse: '286',
        arabic: 'لَا يُكَلِّفُ اللَّهُ نَفْسًا إِلَّا وُسْعَهَا',
        translation: 'Allah does not burden a soul beyond that it can bear.',
        relevance: searchTerms.some(term => 
          ['patience', 'burden', 'soul', 'bear'].includes(term)) ? 'high' : 'medium'
      },
      {
        id: 'q2',
        surah: 'Ash-Shura',
        verse: '30',
        arabic: 'وَمَا أَصَابَكُم مِّن مُّصِيبَةٍ فَبِمَا كَسَبَتْ أَيْدِيكُمْ وَيَعْفُو عَن كَثِيرٍ',
        translation: 'And whatever strikes you of disaster - it is for what your hands have earned; but He pardons much.',
        relevance: searchTerms.some(term => 
          ['disaster', 'calamity', 'forgive', 'pardon'].includes(term)) ? 'high' : 'medium'
      },
      {
        id: 'q3',
        surah: 'Al-Imran',
        verse: '103',
        arabic: 'وَاعْتَصِمُوا بِحَبْلِ اللَّهِ جَمِيعًا وَلَا تَفَرَّقُوا',
        translation: 'And hold firmly to the rope of Allah all together and do not become divided.',
        relevance: searchTerms.some(term => 
          ['unity', 'together', 'divided', 'community'].includes(term)) ? 'high' : 'low'
      },
      {
        id: 'q4',
        surah: 'Al-Hujurat',
        verse: '13',
        arabic: 'يَا أَيُّهَا النَّاسُ إِنَّا خَلَقْنَاكُم مِّن ذَكَرٍ وَأُنثَىٰ وَجَعَلْنَاكُمْ شُعُوبًا وَقَبَائِلَ لِتَعَارَفُوا',
        translation: 'O mankind, indeed We have created you from male and female and made you peoples and tribes that you may know one another.',
        relevance: searchTerms.some(term => 
          ['diversity', 'race', 'tribe', 'people', 'humanity', 'equality'].includes(term)) ? 'high' : 'low'
      },
      {
        id: 'q5',
        surah: 'Al-Isra',
        verse: '32',
        arabic: 'وَلَا تَقْرَبُوا الزِّنَا ۖ إِنَّهُ كَانَ فَاحِشَةً وَسَاءَ سَبِيلًا',
        translation: 'And do not approach unlawful sexual intercourse. Indeed, it is ever an immorality and is evil as a way.',
        relevance: searchTerms.some(term => 
          ['morality', 'chastity', 'purity', 'sin'].includes(term)) ? 'high' : 'low'
      }
    ],
    hadith: [
      {
        id: 'h1',
        arabic: 'مَا أَصَابَ الْمُسْلِمَ مِنْ نَصَبٍ وَلَا وَصَبٍ وَلَا هَمٍّ وَلَا حُزْنٍ وَلَا أَذًى وَلَا غَمٍّ حَتَّى الشَّوْكَةِ يُشَاكُهَا إِلَّا كَفَّرَ اللَّهُ بِهَا مِنْ خَطَايَاهُ',
        translation: 'No fatigue, nor disease, nor sorrow, nor sadness, nor hurt, nor distress befalls a Muslim, not even if it were the prick of a thorn, but Allah expiates some of his sins for that.',
        source: 'Sahih al-Bukhari',
        grade: 'Sahih',
        reference: '5641',
        relevance: searchTerms.some(term => 
          ['trials', 'hardship', 'patience', 'suffering'].includes(term)) ? 'high' : 'medium'
      },
      {
        id: 'h2',
        arabic: 'إنَّمَا الأَعْمَالُ بِالنِّيَّاتِ وَإِنَّمَا لِكُلِّ امْرِئٍ مَا نَوَى',
        translation: 'Actions are judged by intentions, so each man will have what he intended.',
        source: 'Sahih al-Bukhari',
        grade: 'Sahih',
        reference: '1',
        relevance: searchTerms.some(term => 
          ['intention', 'sincerity', 'action', 'deed'].includes(term)) ? 'high' : 'low'
      },
      {
        id: 'h3',
        arabic: 'مَثَلُ الْمُؤْمِنِينَ فِي تَوَادِّهِمْ وَتَرَاحُمِهِمْ وَتَعَاطُفِهِمْ مَثَلُ الْجَسَدِ إِذَا اشْتَكَى مِنْهُ عُضْوٌ تَدَاعَى لَهُ سَائِرُ الْجَسَدِ بِالسَّهَرِ وَالْحُمَّى',
        translation: 'The believers in their mutual kindness, compassion and sympathy are just like one body. When one limb suffers, the whole body responds to it with wakefulness and fever.',
        source: 'Sahih Muslim',
        grade: 'Sahih',
        reference: '2586',
        relevance: searchTerms.some(term => 
          ['unity', 'community', 'brotherhood', 'compassion'].includes(term)) ? 'high' : 'low'
      },
      {
        id: 'h4',
        arabic: 'مَنْ كَانَ يُؤْمِنُ بِاللَّهِ وَالْيَوْمِ الآخِرِ فَلْيَقُلْ خَيْرًا أَوْ لِيَصْمُتْ',
        translation: 'Let him who believes in Allah and the Last Day either speak good or remain silent.',
        source: 'Sahih al-Bukhari',
        grade: 'Sahih',
        reference: '6018',
        relevance: searchTerms.some(term => 
          ['speech', 'tongue', 'silence', 'word'].includes(term)) ? 'high' : 'low'
      }
    ],
    quotes: [
      {
        id: 'q1',
        text: 'Patience is of two kinds: patience over what pains you, and patience over what you love but which it is not right for you to do.',
        author: 'Ibn al-Qayyim',
        source: 'Madaarij as-Saalikeen',
        relevance: searchTerms.some(term => 
          ['patience', 'restraint', 'discipline'].includes(term)) ? 'high' : 'medium'
      },
      {
        id: 'q2',
        text: 'The strongest believer is better and more beloved to Allah than the weak believer, while there is good in both.',
        author: 'Prophet Muhammad ﷺ',
        source: 'Sahih Muslim',
        relevance: searchTerms.some(term => 
          ['strength', 'believer', 'faith', 'strong'].includes(term)) ? 'high' : 'low'
      },
      {
        id: 'q3',
        text: 'Verily in the remembrance of Allah do hearts find rest.',
        author: 'Quran 13:28',
        source: 'Ar-Ra\'d',
        relevance: searchTerms.some(term => 
          ['remembrance', 'peace', 'heart', 'tranquility'].includes(term)) ? 'high' : 'low'
      },
      {
        id: 'q4',
        text: 'Be in this world as if you were a stranger or a traveler along a path.',
        author: 'Prophet Muhammad ﷺ',
        source: 'Sahih al-Bukhari',
        relevance: searchTerms.some(term => 
          ['dunya', 'world', 'attachment', 'traveler'].includes(term)) ? 'high' : 'low'
      }
    ]
  };
  
  // Filter content based on search terms
  const filterBySearchTerms = (items, textFields) => {
    if (!query.trim()) return items;
    
    return items.filter(item => {
      return searchTerms.some(term => {
        return textFields.some(field => {
          if (!item[field]) return false;
          return item[field].toLowerCase().includes(term);
        });
      });
    });
  };

  // Combine base content with user content and annotate source
  const combinedContent = {
    quran: [
      ...((userContent.quran || []).map(c => ({ ...c, __isUser: true }))),
      ...baseContent.quran.map(c => ({ ...c, __isUser: false }))
    ],
    hadith: [
      ...((userContent.hadith || []).map(c => ({ ...c, __isUser: true }))),
      ...baseContent.hadith.map(c => ({ ...c, __isUser: false }))
    ],
    quotes: [
      ...((userContent.quotes || []).map(c => ({ ...c, __isUser: true }))),
      ...baseContent.quotes.map(c => ({ ...c, __isUser: false }))
    ]
  };

  // Filter results based on search query
  const results = {
    quran: filterBySearchTerms(combinedContent.quran, ['surah', 'translation', 'arabic']),
    hadith: filterBySearchTerms(combinedContent.hadith, ['translation', 'arabic', 'source']),
    quotes: filterBySearchTerms(combinedContent.quotes, ['text', 'author', 'source'])
  };
  
  // If no search query, prioritize user content and show all
  if (!query.trim()) {
    const sortByDateDesc = (a, b) => {
      const ad = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bd = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return bd - ad;
    };
    results.quran = [
      ...combinedContent.quran.filter(i => i.__isUser).sort(sortByDateDesc),
      ...combinedContent.quran.filter(i => !i.__isUser)
    ];
    results.hadith = [
      ...combinedContent.hadith.filter(i => i.__isUser).sort(sortByDateDesc),
      ...combinedContent.hadith.filter(i => !i.__isUser)
    ];
    results.quotes = [
      ...combinedContent.quotes.filter(i => i.__isUser).sort(sortByDateDesc),
      ...combinedContent.quotes.filter(i => !i.__isUser)
    ];
  }
  
  dispatch({
    type: 'SET_SEARCH_RESULTS',
    payload: results
  });
}