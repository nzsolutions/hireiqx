// import { create } from 'zustand';

// const useCanvasStore = create((set, get) => ({
//     // State
//     template: null,
//     elements: [],
//     selectedElementId: null,
//     canvasSize: { width: 800, height: 1100 },
//     background: { color: '#FFFFFF', image: null },
    
//     // Template actions
//     setTemplate: (template) => set({ template }),
    
//     // Element actions
//     addElement: (element) => {
//         const newElement = {
//             ...element,
//             id: element.id || `element_${Date.now()}_${Math.random()}`,
//             zIndex: get().elements.length,
//         };
//         set((state) => ({
//             elements: [...state.elements, newElement]
//         }));
//         return newElement.id;
//     },
    
//     updateElement: (id, updates) => set((state) => ({
//         elements: state.elements.map(el => 
//             el.id === id ? { ...el, ...updates } : el
//         )
//     })),
    
//     deleteElement: (id) => set((state) => ({
//         elements: state.elements.filter(el => el.id !== id),
//         selectedElementId: state.selectedElementId === id ? null : state.selectedElementId
//     })),
    
//     clearElements: () => set({ elements: [], selectedElementId: null }),
    
//     selectElement: (id) => set({ selectedElementId: id }),
    
//     clearSelection: () => set({ selectedElementId: null }),
    
//     // Canvas settings
//     setCanvasSize: (width, height) => set({ canvasSize: { width, height } }),
    
//     setBackground: (color, image) => set({ background: { color, image } }),
    
//     // Getters
//     getElementById: (id) => get().elements.find(el => el.id === id),
    
//     getElementsByKeyword: (keyword) => get().elements.filter(el => el.keyword === keyword),
    
//     // Batch operations
//     updateMultipleElements: (updates) => {
//         const elements = get().elements;
//         const newElements = elements.map(el => {
//             const update = updates.find(u => u.id === el.id);
//             return update ? { ...el, ...update } : el;
//         });
//         set({ elements: newElements });
//     },
// }));

// export default useCanvasStore;





// import { create } from 'zustand';

// let _uid = 0;
// const generateId = (prefix = 'el') => `${prefix}_${Date.now()}_${++_uid}`;

// export const useCanvasStore = create((set, get) => ({
//   elements: [],
//   selectedId: null,
//   canvasSize: { width: 794, height: 1123 },
//   background: { color: '#ffffff', image: null },
//   zoom: 0.72,
//   pan: { x: 0, y: 0 },
//   showGrid: false,
//   snapEnabled: true,
  
//   // History
//   history: [],
//   historyIndex: -1,
  
//   // Element actions
//   addElement: (element, x, y) => {
//     const newElement = {
//       ...element,
//       id: generateId(element.type),
//       x: x - (element.width || 100) / 2,
//       y: y - (element.height || 50) / 2,
//       zIndex: get().elements.length,
//     };
    
//     set((state) => ({
//       elements: [...state.elements, newElement],
//       selectedId: newElement.id,
//     }));
    
//     get().saveToHistory();
//   },
  
//   updateElement: (id, updates) => {
//     set((state) => ({
//       elements: state.elements.map(el => 
//         el.id === id ? { ...el, ...updates } : el
//       ),
//     }));
//     get().saveToHistory();
//   },
  
//   deleteElement: (id) => {
//     set((state) => ({
//       elements: state.elements.filter(el => el.id !== id),
//       selectedId: state.selectedId === id ? null : state.selectedId,
//     }));
//     get().saveToHistory();
//   },
  
//   duplicateElement: (element) => {
//     const newElement = {
//       ...element,
//       id: generateId(element.type),
//       x: element.x + 20,
//       y: element.y + 20,
//       zIndex: get().elements.length,
//     };
//     set((state) => ({
//       elements: [...state.elements, newElement],
//       selectedId: newElement.id,
//     }));
//     get().saveToHistory();
//   },
  
//   setSelectedId: (id) => set({ selectedId: id }),
  
//   // Canvas settings
//   setCanvasSize: (size) => set({ canvasSize: size }),
//   setBackground: (bg) => set({ background: bg }),
//   setZoom: (zoom) => set({ zoom: Math.max(0.2, Math.min(3, zoom)) }),
//   setPan: (pan) => set({ pan }),
//   setShowGrid: (show) => set({ showGrid: show }),
//   setSnapEnabled: (enabled) => set({ snapEnabled: enabled }),
  
//   // Load template
//   loadTemplate: (template) => {
//     set({
//       elements: template.elements || [],
//       canvasSize: template.canvasSize || { width: 794, height: 1123 },
//       background: template.background || { color: '#ffffff', image: null },
//       selectedId: null,
//     });
//     get().saveToHistory(true);
//   },
  
//   clearCanvas: () => {
//     set({ elements: [], selectedId: null });
//     get().saveToHistory();
//   },
  
//   // History
//   saveToHistory: (reset = false) => {
//     const state = get();
//     const snapshot = {
//       elements: JSON.parse(JSON.stringify(state.elements)),
//       canvasSize: { ...state.canvasSize },
//       background: { ...state.background },
//     };
    
//     if (reset) {
//       set({ history: [snapshot], historyIndex: 0 });
//     } else {
//       const newHistory = state.history.slice(0, state.historyIndex + 1);
//       newHistory.push(snapshot);
//       set({ history: newHistory, historyIndex: newHistory.length - 1 });
//     }
//   },
  
//   undo: () => {
//     const state = get();
//     if (state.historyIndex > 0) {
//       const prev = state.history[state.historyIndex - 1];
//       set({
//         elements: prev.elements,
//         canvasSize: prev.canvasSize,
//         background: prev.background,
//         historyIndex: state.historyIndex - 1,
//       });
//     }
//   },
  
//   redo: () => {
//     const state = get();
//     if (state.historyIndex < state.history.length - 1) {
//       const next = state.history[state.historyIndex + 1];
//       set({
//         elements: next.elements,
//         canvasSize: next.canvasSize,
//         background: next.background,
//         historyIndex: state.historyIndex + 1,
//       });
//     }
//   },
  
//   canUndo: () => get().historyIndex > 0,
//   canRedo: () => get().historyIndex < get().history.length - 1,
// }));




import { create } from 'zustand';

let _uid = 0;
const generateId = (prefix = 'el') => `${prefix}_${Date.now()}_${++_uid}`;

export const useCanvasStore = create((set, get) => ({

  // ✅ MULTI-PAGE STRUCTURE (FIXED)
  pages: [
    {
      id: 'page_1',
      elements: []
    }
  ],
  currentPage: 0,

  selectedId: null,
  canvasSize: { width: 794, height: 1123 },
  background: { color: '#ffffff', image: null },
  zoom: 0.72,
  pan: { x: 0, y: 0 },
  showGrid: false,
  snapEnabled: true,

  // History
  history: [],
  historyIndex: -1,

  // ===============================
  // ✅ ELEMENT ACTIONS (UPDATED)
  // ===============================

  addElement: (element, x, y) => {
    const { pages, currentPage } = get();

    const newElement = {
      ...element,
      id: generateId(element.type),
      x: x - (element.width || 100) / 2,
      y: y - (element.height || 50) / 2,
      zIndex: pages[currentPage].elements.length,
    };

    const updatedPages = [...pages];
    updatedPages[currentPage].elements.push(newElement);

    set({
      pages: updatedPages,
      selectedId: newElement.id,
    });

    get().saveToHistory();
  },

  updateElement: (id, updates) => {
    set((state) => ({
      pages: state.pages.map(page => ({
        ...page,
        elements: page.elements.map(el =>
          el.id === id ? { ...el, ...updates } : el
        )
      }))
    }));

    get().saveToHistory();
  },

  deleteElement: (id) => {
    set((state) => ({
      pages: state.pages.map(page => ({
        ...page,
        elements: page.elements.filter(el => el.id !== id)
      })),
      selectedId: state.selectedId === id ? null : state.selectedId,
    }));

    get().saveToHistory();
  },

  duplicateElement: (element) => {
    const { pages, currentPage } = get();

    const newElement = {
      ...element,
      id: generateId(element.type),
      x: element.x + 20,
      y: element.y + 20,
      zIndex: pages[currentPage].elements.length,
    };

    const updatedPages = [...pages];
    updatedPages[currentPage].elements.push(newElement);

    set({
      pages: updatedPages,
      selectedId: newElement.id,
    });

    get().saveToHistory();
  },

  setSelectedId: (id) => set({ selectedId: id }),

  // ===============================
  // ✅ PAGE MANAGEMENT (NEW)
  // ===============================

  addPage: () => {
    const newPage = {
      id: generateId('page'),
      elements: []
    };

    set((state) => ({
      pages: [...state.pages, newPage],
      currentPage: state.pages.length
    }));
  },

  setCurrentPage: (index) => set({ currentPage: index }),

  // ===============================
  // Canvas settings
  // ===============================

  setCanvasSize: (size) => set({ canvasSize: size }),
  setBackground: (bg) => set({ background: bg }),
  setZoom: (zoom) => set({ zoom: Math.max(0.2, Math.min(3, zoom)) }),
  setPan: (pan) => set({ pan }),
  setShowGrid: (show) => set({ showGrid: show }),
  setSnapEnabled: (enabled) => set({ snapEnabled: enabled }),

  // ===============================
  // ✅ LOAD TEMPLATE (FIXED)
  // ===============================

  loadTemplate: (template) => {
    set({
      pages: template.pages || [
        {
          id: 'page_1',
          elements: template.elements || []
        }
      ],
      currentPage: 0,
      canvasSize: template.canvasSize || { width: 794, height: 1123 },
      background: template.background || { color: '#ffffff', image: null },
      selectedId: null,
    });

    get().saveToHistory(true);
  },

  // ===============================
  // ✅ CLEAR CANVAS (FIXED)
  // ===============================

  clearCanvas: () => {
    set({
      pages: [{ id: 'page_1', elements: [] }],
      currentPage: 0,
      selectedId: null
    });

    get().saveToHistory();
  },

  // ===============================
  // ✅ HISTORY (UPDATED)
  // ===============================

  saveToHistory: (reset = false) => {
    const state = get();

    const snapshot = {
      pages: JSON.parse(JSON.stringify(state.pages)),
      canvasSize: { ...state.canvasSize },
      background: { ...state.background },
    };

    if (reset) {
      set({ history: [snapshot], historyIndex: 0 });
    } else {
      const newHistory = state.history.slice(0, state.historyIndex + 1);
      newHistory.push(snapshot);
      set({ history: newHistory, historyIndex: newHistory.length - 1 });
    }
  },

  undo: () => {
    const state = get();
    if (state.historyIndex > 0) {
      const prev = state.history[state.historyIndex - 1];
      set({
        pages: prev.pages,
        canvasSize: prev.canvasSize,
        background: prev.background,
        historyIndex: state.historyIndex - 1,
      });
    }
  },

  redo: () => {
    const state = get();
    if (state.historyIndex < state.history.length - 1) {
      const next = state.history[state.historyIndex + 1];
      set({
        pages: next.pages,
        canvasSize: next.canvasSize,
        background: next.background,
        historyIndex: state.historyIndex + 1,
      });
    }
  },

  canUndo: () => get().historyIndex > 0,
  canRedo: () => get().historyIndex < get().history.length - 1,

}));