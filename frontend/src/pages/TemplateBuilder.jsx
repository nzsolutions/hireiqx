
// // components/TemplateBuilder.jsx
// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { DndProvider, useDrag, useDrop } from 'react-dnd';
// import { HTML5Backend } from 'react-dnd-html5-backend';
// import toast, { Toaster } from 'react-hot-toast';

// const API_URL = 'http://localhost:8000';

// // ─── Placeholder helpers ──────────────────────────────────────────────────────
// const PLACEHOLDER_DISPLAY_MAP = {
//   '{{name}}': 'Name',
//   '{{title}}': 'Title',
//   '{{contact}}': 'Contact',
//   '{{professional_summary}}': 'Professional Summary',
//   '{{skills}}': 'Skills',
//   '{{experience}}': 'Experience',
//   '{{education}}': 'Education',
//   '{{projects}}': 'Projects',
//   '{{certifications}}': 'Certifications',
//   '{{languages}}': 'Languages',
//   '{{content}}': 'Content',
//   '{{section}}': 'Section',
//   '{{preamble}}': 'Header',
// };

// const isPlaceholderTag = (s) =>
//   typeof s === 'string' && s.startsWith('{{') && s.endsWith('}}');

// const getPlaceholderDisplay = (content) => {
//   if (!content || typeof content !== 'string') return content;
//   if (isPlaceholderTag(content)) {
//     return PLACEHOLDER_DISPLAY_MAP[content] || content.slice(2, -2).replace(/_/g, ' ');
//   }
//   return content;
// };

// // Resolve what text to actually render for a canvas element
// function resolveDisplayText(el) {
//   const raw = el.content || '';
//   const display = el.displayContent || '';

//   // Still a live placeholder tag — show friendly label
//   if (el.isPlaceholder && isPlaceholderTag(raw)) {
//     return getPlaceholderDisplay(raw);
//   }
//   // Content has real text (after fill)
//   if (raw && !isPlaceholderTag(raw)) return raw;
//   // Fallback to displayContent
//   if (display && !isPlaceholderTag(display)) return display;
//   return getPlaceholderDisplay(raw) || '';
// }

// // ─── Constants ────────────────────────────────────────────────────────────────
// const FONT_FAMILIES = [
//   'Arial', 'Georgia', 'Times New Roman', 'Helvetica', 'Verdana',
//   'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins',
// ];

// const FONT_WEIGHTS = [
//   { value: '300', label: 'Light' }, { value: '400', label: 'Regular' },
//   { value: '500', label: 'Medium' }, { value: '600', label: 'Semi Bold' },
//   { value: '700', label: 'Bold' }, { value: '800', label: 'Extra Bold' },
// ];

// const TEXT_ALIGNS = [
//   { value: 'left', label: 'Left' }, { value: 'center', label: 'Center' },
//   { value: 'right', label: 'Right' }, { value: 'justify', label: 'Justify' },
// ];

// const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'double'];

// const PAGE_SIZES = {
//   A4: { width: 794, height: 1123, label: 'A4' },
//   Letter: { width: 816, height: 1056, label: 'Letter' },
//   Legal: { width: 816, height: 1404, label: 'Legal' },
// };

// const THEMES = [
//   { name: 'Classic White', bg: '#ffffff' },
//   { name: 'Dark Professional', bg: '#1e293b' },
//   { name: 'Elegant Ivory', bg: '#fef3c7' },
//   { name: 'Modern Teal', bg: '#f0fdfa' },
// ];

// const SIDEBAR_ITEMS = [
//   { group: 'Resume Fields', type: 'text', label: 'Name', placeholder: '{{name}}', defaultProps: { content: '{{name}}', isPlaceholder: true, fontSize: 16, fontWeight: '700', fontFamily: 'Georgia', fontColor: '#1e293b', width: 300, height: 48 } },
//   { group: 'Resume Fields', type: 'text', label: 'Title', placeholder: '{{title}}', defaultProps: { content: '{{title}}', isPlaceholder: true, fontSize: 16, fontWeight: '500', fontFamily: 'Arial', fontColor: '#475569', width: 300, height: 36 } },
//   { group: 'Resume Fields', type: 'text', label: 'Contact', placeholder: '{{contact}}', defaultProps: { content: '{{contact}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#64748b', width: 400, height: 30 } },
//   { group: 'Resume Fields', type: 'text', label: 'Summary', placeholder: '{{professional_summary}}', defaultProps: { content: '{{professional_summary}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#475569', width: 400, height: 100 } },
//   { group: 'Resume Fields', type: 'text', label: 'Skills', placeholder: '{{skills}}', defaultProps: { content: '{{skills}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#475569', width: 300, height: 80 } },
//   { group: 'Resume Fields', type: 'text', label: 'Experience', placeholder: '{{experience}}', defaultProps: { content: '{{experience}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#475569', width: 450, height: 200 } },
//   { group: 'Resume Fields', type: 'text', label: 'Education', placeholder: '{{education}}', defaultProps: { content: '{{education}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#475569', width: 400, height: 100 } },
//   { group: 'Resume Fields', type: 'text', label: 'Projects', placeholder: '{{projects}}', defaultProps: { content: '{{projects}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#475569', width: 400, height: 150 } },
//   { group: 'Resume Fields', type: 'text', label: 'Certifications', placeholder: '{{certifications}}', defaultProps: { content: '{{certifications}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#475569', width: 300, height: 80 } },
//   { group: 'Resume Fields', type: 'text', label: 'Languages', placeholder: '{{languages}}', defaultProps: { content: '{{languages}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#475569', width: 200, height: 60 } },
  
//   // Keep Heading and Paragraph at their original sizes (not placeholders)
//   { group: 'Text & Labels', type: 'text', label: 'Heading', placeholder: null, defaultProps: { content: 'Heading', fontSize: 24, fontWeight: '700', fontFamily: 'Georgia', fontColor: '#1e293b', width: 200, height: 36 } },
//   { group: 'Text & Labels', type: 'text', label: 'Paragraph', placeholder: null, defaultProps: { content: 'Lorem ipsum dolor sit amet...', fontSize: 14, fontFamily: 'Arial', fontColor: '#475569', width: 300, height: 100 } },
  
//   { group: 'Shapes & Lines', type: 'shape', label: 'Rectangle', placeholder: null, defaultProps: { fillColor: '#3b82f6', width: 150, height: 100 } },
//   { group: 'Shapes & Lines', type: 'line', label: 'Divider', placeholder: null, defaultProps: { strokeColor: '#cbd5e1', strokeWidth: 2, width: 300, height: 2 } },
//   { group: 'Media', type: 'image', label: 'Image', placeholder: null, defaultProps: { width: 120, height: 120 } },
// ];

// // ─── Preview Modal ────────────────────────────────────────────────────────────
// function PreviewModal({ pages, canvasSize, background, templateName, onClose }) {
//   const renderEl = (el) => {
//     if (el.visible === false) return null;
//     const base = {
//       position: 'absolute',
//       left: el.x,
//       top: el.y,
//       width: el.width,
//       height: el.height,
//       transform: `rotate(${el.rotation || 0}deg)`,
//       opacity: el.opacity ?? 1,
//       zIndex: el.zIndex || 0,
//       boxSizing: 'border-box',
//     };

//     if (el.type === 'text') {
//       // In preview, content has already been filled by the dummy API
//       const raw = el.content || '';
//       const display = el.displayContent || '';

//       let text = '';
//       if (el.isPlaceholder && isPlaceholderTag(raw)) {
//         // Unfilled placeholder — skip
//         return null;
//       } else if (raw && !isPlaceholderTag(raw)) {
//         text = raw;
//       } else if (display && !isPlaceholderTag(display)) {
//         text = display;
//       }

//       if (!text) return null;

//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             fontFamily: el.fontFamily || 'Arial, sans-serif',
//             fontSize: `${el.fontSize || 12}px`,
//             fontWeight: el.fontWeight || '400',
//             color: el.fontColor || '#1e293b',
//             textAlign: el.textAlign || 'left',
//             lineHeight: el.lineHeight || 1.5,
//             letterSpacing: `${el.letterSpacing || 0}px`,
//             backgroundColor: 'transparent',
//             border: 'none',
//             borderRadius: el.borderRadius || 0,
//             padding: `${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px`,
//             whiteSpace: 'pre-wrap',
//             wordBreak: 'break-word',
//             overflow: 'hidden',
//           }}
//         >
//           {text}
//         </div>
//       );
//     }

//     if (el.type === 'shape') {
//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             backgroundColor: el.fillColor || '#3b82f6',
//             borderRadius: el.borderRadius || 0,
//             border: el.strokeWidth
//               ? `${el.strokeWidth}px solid ${el.strokeColor || '#000'}`
//               : 'none',
//           }}
//         />
//       );
//     }

//     if (el.type === 'line') {
//       return (
//         <div key={el.id} style={{ ...base, backgroundColor: el.strokeColor || '#cbd5e1' }} />
//       );
//     }

//     if (el.type === 'image' && el.imageSrc) {
//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             overflow: 'hidden',
//             borderRadius: el.borderRadius || 0,
//           }}
//         >
//           <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//         </div>
//       );
//     }

//     return null;
//   };

//   return (
//     <div style={previewStyles.overlay} onClick={onClose}>
//       <div style={previewStyles.modal} onClick={(e) => e.stopPropagation()}>
//         <div style={previewStyles.header}>
//           <span style={{ fontSize: 20 }}>👁</span>
//           <div style={{ flex: 1, marginLeft: 12 }}>
//             <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15 }}>
//               {templateName} — Preview
//             </div>
//             <div style={{ color: '#64748b', fontSize: 11 }}>Template layout preview with dummy data</div>
//           </div>
//           <button onClick={onClose} style={previewStyles.closeBtn}>
//             Close
//           </button>
//         </div>
//         <div style={previewStyles.scrollArea}>
//           {pages.map((pageElements, pi) => (
//             <div
//               key={pi}
//               style={{
//                 width: canvasSize.width,
//                 minHeight: canvasSize.height,
//                 backgroundColor: background.image ? 'transparent' : (background.color || '#ffffff'),
//                 backgroundImage: background.image ? `url(${background.image})` : 'none',
//                 backgroundSize: 'cover',
//                 backgroundPosition: 'center',
//                 position: 'relative',
//                 margin: '0 auto 32px',
//                 boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
//                 overflow: 'hidden',
//               }}
//             >
//               {[...pageElements]
//                 .filter((el) => el.visible !== false)
//                 .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                 .map((el) => renderEl(el))}
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// const previewStyles = {
//   overlay: {
//     position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
//     zIndex: 99999, display: 'flex', alignItems: 'center',
//     justifyContent: 'center', padding: 24,
//   },
//   modal: {
//     background: '#0f172a', borderRadius: 16, border: '1px solid #1e3a5f',
//     width: '90vw', maxWidth: 900, maxHeight: '92vh',
//     display: 'flex', flexDirection: 'column', overflow: 'hidden',
//   },
//   header: {
//     display: 'flex', alignItems: 'center', padding: '14px 20px',
//     borderBottom: '1px solid #1e293b', flexShrink: 0,
//   },
//   scrollArea: { flex: 1, overflowY: 'auto', background: '#e2e8f0', padding: '40px 24px' },
//   closeBtn: {
//     padding: '6px 14px', background: '#334155', color: '#f1f5f9',
//     border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12,
//   },
// };

// // ─── Save Success Modal ───────────────────────────────────────────────────────
// function SaveSuccessModal({ templateName, onClose, onGoGallery, onPreview }) {
//   return (
//     <div style={{
//       position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
//       zIndex: 99998, display: 'flex', alignItems: 'center', justifyContent: 'center',
//     }}>
//       <div style={{
//         background: '#1e293b', borderRadius: 20, padding: 40, maxWidth: 440,
//         width: '90%', border: '1px solid #334155', textAlign: 'center',
//       }}>
//         <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
//         <h2 style={{ color: '#f1f5f9', margin: '0 0 8px', fontSize: 22 }}>Template Saved!</h2>
//         <p style={{ color: '#94a3b8', marginBottom: 28, fontSize: 14 }}>
//           <strong style={{ color: '#38bdf8' }}>{templateName}</strong> has been saved.
//         </p>
//         <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
//           <button onClick={onPreview} style={{ padding: '12px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
//             Preview
//           </button>
//           <button onClick={onGoGallery} style={{ padding: '12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
//             Go to Gallery
//           </button>
//           <button onClick={onClose} style={{ padding: '10px', background: 'transparent', color: '#64748b', border: '1px solid #334155', borderRadius: 10, cursor: 'pointer', fontSize: 13 }}>
//             Continue Editing
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Draggable Sidebar Item ───────────────────────────────────────────────────
// function DraggableItem({ item, isOnCanvas, onMouseEnter, onMouseLeave }) {
//   const [{ isDragging }, drag] = useDrag(() => ({
//     type: 'SIDEBAR_ELEMENT',
//     item: { type: item.type, defaultProps: item.defaultProps, label: item.label },
//     collect: (m) => ({ isDragging: !!m.isDragging() }),
//   }), [item]);

//   return (
//     <div
//       ref={drag}
//       onMouseEnter={onMouseEnter}
//       onMouseLeave={onMouseLeave}
//       style={{
//         padding: '8px 12px', borderRadius: 8, display: 'flex',
//         alignItems: 'center', gap: 10, fontSize: 18, userSelect: 'none',
//         cursor: isDragging ? 'grabbing' : 'grab', opacity: isDragging ? 0.5 : 1,
//         background: isOnCanvas ? '#f0f9ff' : '#f8fafc',
//         border: isOnCanvas ? '1px solid #38bdf8' : '1px solid #e2e8f0',
//         marginBottom: 6,
//       }}
//     >
//       <span>{item.label}</span>
//       {isOnCanvas && (
//         <span style={{ marginLeft: 'auto', background: '#38bdf8', color: '#fff', borderRadius: 10, fontSize: 18, padding: '2px 6px' }}>
//           on canvas
//         </span>
//       )}
//     </div>
//   );
// }

// // ─── Canvas Drop Zone ─────────────────────────────────────────────────────────
// function CanvasDropZone({ children, onDrop, onCanvasClick, onWheel, canvasRectRef, style }) {
//   const dropRef = useRef(null);
//   const [, drop] = useDrop(() => ({
//     accept: 'SIDEBAR_ELEMENT',
//     drop: (item, monitor) => {
//       const offset = monitor.getClientOffset();
//       if (!offset || !dropRef.current) return;
//       const rect = dropRef.current.getBoundingClientRect();
//       if (canvasRectRef) canvasRectRef.current = rect;
//       onDrop(item, offset.x - rect.left, offset.y - rect.top);
//     },
//   }), [onDrop]);

//   const setRef = useCallback((el) => {
//     dropRef.current = el;
//     drop(el);
//     if (canvasRectRef) canvasRectRef.current = el ? el.getBoundingClientRect() : null;
//   }, [drop]);

//   return (
//     <div ref={setRef} style={style} onMouseDown={onCanvasClick} onWheel={onWheel}>
//       {children}
//     </div>
//   );
// }

// // ─── Resize Handles ───────────────────────────────────────────────────────────
// function ResizeHandles({ onResizeStart }) {
//   const handles = [
//     { p: 'nw', s: { top: -4, left: -4, cursor: 'nw-resize' } },
//     { p: 'n', s: { top: -4, left: '50%', transform: 'translateX(-50%)', cursor: 'n-resize' } },
//     { p: 'ne', s: { top: -4, right: -4, cursor: 'ne-resize' } },
//     { p: 'e', s: { top: '50%', right: -4, transform: 'translateY(-50%)', cursor: 'e-resize' } },
//     { p: 'se', s: { bottom: -4, right: -4, cursor: 'se-resize' } },
//     { p: 's', s: { bottom: -4, left: '50%', transform: 'translateX(-50%)', cursor: 's-resize' } },
//     { p: 'sw', s: { bottom: -4, left: -4, cursor: 'sw-resize' } },
//     { p: 'w', s: { top: '50%', left: -4, transform: 'translateY(-50%)', cursor: 'w-resize' } },
//   ];
//   return handles.map((h, i) => (
//     <div
//       key={i}
//       style={{
//         position: 'absolute', width: 8, height: 8,
//         background: '#3b82f6', border: '1.5px solid white',
//         borderRadius: 2, zIndex: 10000, ...h.s,
//       }}
//       onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); onResizeStart(e, h.p); }}
//     />
//   ));
// }

// // ─── Canvas Element ───────────────────────────────────────────────────────────
// function CanvasElement({
//   element, isSelected, isHighlighted, zoom, onSelect, onDragStart,
//   onResizeStart, onDoubleClick, editingId, editContent, setEditContent, onEditBlur,
// }) {
//   const isPlaceholder = element.isPlaceholder && isPlaceholderTag(element.content);
//   const displayText = resolveDisplayText(element);

//   const baseStyle = {
//     position: 'absolute',
//     left: element.x * zoom,
//     top: element.y * zoom,
//     width: element.width * zoom,
//     height: element.height * zoom,
//     transform: `rotate(${element.rotation || 0}deg)`,
//     zIndex: (element.zIndex || 0) + (isSelected ? 1000 : 0),
//     opacity: element.opacity ?? 1,
//     cursor: 'move',
//     boxSizing: 'border-box',
//   };

//   if (element.type === 'text') {
//     const fontSize = element.isPlaceholder 
//     ? Math.max(16, element.fontSize || 16)
//     : (element.fontSize || 14);
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           fontFamily: element.fontFamily || 'Arial',
//           fontSize: `${fontSize * zoom}px`,
//           fontWeight: element.fontWeight || '400',
//           color: element.fontColor || '#1e293b',
//           textAlign: element.textAlign || 'left',
//           lineHeight: element.lineHeight || 1.4,
//           letterSpacing: element.letterSpacing || 0,
//           backgroundColor: isPlaceholder ? 'rgba(56, 189, 248, 0.08)' : (element.backgroundColor || 'transparent'),
//           padding: `${element.paddingTop || 0}px ${element.paddingRight || 0}px ${element.paddingBottom || 0}px ${element.paddingLeft || 0}px`,
//           border: isPlaceholder
//             ? `1px dashed #38bdf8`
//             : element.borderWidth
//               ? `${element.borderWidth}px ${element.borderStyle || 'solid'} ${element.borderColor || '#ccc'}`
//               : 'none',
//           borderRadius: element.borderRadius || 0,
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//           whiteSpace: 'pre-wrap',
//           wordBreak: 'break-word',
//           overflow: 'hidden',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: element.textAlign === 'center' ? 'center' : element.textAlign === 'right' ? 'flex-end' : 'flex-start',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//         onDoubleClick={() => onDoubleClick(element.id, element.content)}
//       >
//         {editingId === element.id ? (
//   <textarea
//     value={editContent}
//     onChange={(e) => setEditContent(e.target.value)}
//     onBlur={onEditBlur}
//     onKeyDown={(e) => {
//       if (e.key === 'Escape') onEditBlur();
//     }}
//     autoFocus
//     style={{
//       width: '100%',
//       height: '100%',
//       border: 'none',
//       background: 'transparent',
//       resize: 'none',
//       font: 'inherit',
//       outline: 'none',
//       overflow: 'hidden',  // ← Add this to remove scrollbar
//       scrollbarWidth: 'none',  // ← For Firefox
//       msOverflowStyle: 'none',  // ← For IE/Edge
//     }}
//   />
// ) : (
//   <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>
//     {displayText}
//   </div>
// )}
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'shape') {
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           backgroundColor: element.fillColor || '#3b82f6',
//           border: element.strokeWidth ? `${element.strokeWidth}px solid ${element.strokeColor || '#000'}` : 'none',
//           borderRadius: element.borderRadius || 0,
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'line') {
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           backgroundColor: element.strokeColor || '#cbd5e1',
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//  if (element.type === 'image') {
//   return (
//     <div
//       style={{
//         ...baseStyle,
//         borderRadius: element.borderRadius || 0,
//         border: element.borderWidth ? `${element.borderWidth}px ${element.borderStyle || 'solid'} ${element.borderColor || '#ccc'}` : 'none',
//         overflow: 'hidden',
//         outline: isSelected ? '2px solid #3b82f6' : 'none',
//         outlineOffset: '2px',
//         display: 'flex',
//         alignItems: 'center',
//         justifyContent: 'center',
//         backgroundColor: element.backgroundColor || 'transparent',
//       }}
//       onMouseDown={(e) => {
//         e.stopPropagation();
//         onSelect(element.id);
//         onDragStart(e, element);
//       }}
//     >
//       {element.imageSrc ? (
//         <img 
//           src={element.imageSrc} 
//           alt="" 
//           style={{ 
//             width: '100%', 
//             height: '100%', 
//             objectFit: element.objectFit || 'contain',
//             display: 'block',
//           }} 
//         />
//       ) : (
//         <div style={{
//           width: '100%',
//           height: '100%',
//           backgroundColor: '#f1f5f9',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           fontSize: '24px',
//           color: '#94a3b8',
//         }}>
//           🖼️
//         </div>
//       )}
//       {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//     </div>
//   );
// }

//   return null;
// }

// // ─── Page Thumbnail ───────────────────────────────────────────────────────────
// function PageThumbnail({ page, pageIndex, isActive, canvasSize, background, onClick }) {
//   const scale = 80 / canvasSize.width;
//   const thumbH = canvasSize.height * scale;
//   return (
//     <div style={{ cursor: 'pointer', marginBottom: 8 }} onClick={onClick}>
//       <div style={{
//         width: 80, height: Math.min(thumbH, 120), position: 'relative',
//         overflow: 'hidden', borderRadius: 4,
//         border: isActive ? '2px solid #3b82f6' : '2px solid transparent',
//         background: background.color || '#ffffff',
//         boxShadow: isActive ? '0 0 0 1px #3b82f6' : '0 2px 8px rgba(0,0,0,0.3)',
//       }}>
//         {page.slice(0, 20).map((el) => (
//           <div key={el.id} style={{
//             position: 'absolute',
//             left: el.x * scale, top: el.y * scale,
//             width: el.width * scale, height: el.height * scale,
//             backgroundColor: el.type === 'text' ? (el.fontColor || '#94a3b8') : el.type === 'shape' ? (el.fillColor || '#3b82f6') : (el.strokeColor || '#cbd5e1'),
//             opacity: 0.5, borderRadius: (el.borderRadius || 0) * scale,
//           }} />
//         ))}
//       </div>
//       <div style={{ textAlign: 'center', marginTop: 4, fontSize: 9, color: isActive ? '#38bdf8' : '#94a3b8' }}>
//         Page {pageIndex + 1}
//       </div>
//     </div>
//   );
// }

// // ─── Main Template Builder ────────────────────────────────────────────────────
// function TemplateBuilder() {
//   const navigate = useNavigate();
//   const searchParams = new URLSearchParams(window.location.search);
//   const mode = searchParams.get('mode');
//   const templateId = searchParams.get('templateId');

//   const [pages, setPages] = useState([[]]);
//   const [activePage, setActivePage] = useState(0);
//   const [canvasSize, setCanvasSize] = useState({ width: 794, height: 1123 });
//   const [background, setBackground] = useState({ color: '#ffffff', image: null });
//   const [zoom, setZoom] = useState(0.72);
//   const [pan, setPan] = useState({ x: 0, y: 0 });
//   const [showGrid, setShowGrid] = useState(false);
//   const [snapEnabled, setSnapEnabled] = useState(true);
//   const [gridSize, setGridSize] = useState(10);
//   const [selectedId, setSelectedId] = useState(null);
//   const [editingId, setEditingId] = useState(null);
//   const [editContent, setEditContent] = useState('');
//   const [templateName, setTemplateName] = useState('My Template');
//   const [dragging, setDragging] = useState(null);
//   const [resizing, setResizing] = useState(null);
//   const [isPanning, setIsPanning] = useState(false);
//   const [panStart, setPanStart] = useState({ x: 0, y: 0 });
//   const [activeTab, setActiveTab] = useState('elements');
//   const [rightPanelTab, setRightPanelTab] = useState('properties');
//   const [hoveredPlaceholder, setHoveredPlaceholder] = useState(null);
//   const [showPreview, setShowPreview] = useState(false);
//   const [previewPages, setPreviewPages] = useState(null);   // filled pages for preview modal
//   const [showSaveSuccess, setShowSaveSuccess] = useState(false);
//   const [history, setHistory] = useState([[[]]]);
//   const [historyIndex, setHistoryIndex] = useState(0);

//   const pagesRef = useRef([[]]);
//   const activePageRef = useRef(0);
//   const zoomRef = useRef(zoom);
//   const snapRef = useRef(snapEnabled);
//   const gridSizeRef = useRef(gridSize);
//   const canvasRectRef = useRef(null);

//   useEffect(() => { pagesRef.current = pages; }, [pages]);
//   useEffect(() => { activePageRef.current = activePage; }, [activePage]);
//   useEffect(() => { zoomRef.current = zoom; }, [zoom]);
//   useEffect(() => { snapRef.current = snapEnabled; }, [snapEnabled]);
//   useEffect(() => { gridSizeRef.current = gridSize; }, [gridSize]);

//   const elements = pages[activePage] || [];

//   const pushHistory = useCallback((newPages) => {
//     setHistory((prev) => {
//       const trimmed = prev.slice(0, historyIndex + 1);
//       return [...trimmed, JSON.parse(JSON.stringify(newPages))];
//     });
//     setHistoryIndex((prev) => prev + 1);
//   }, [historyIndex]);

//   const undo = useCallback(() => {
//     setHistoryIndex((prev) => {
//       if (prev <= 0) return prev;
//       const nextIdx = prev - 1;
//       setHistory((hist) => {
//         const snapshot = hist[nextIdx] || [[]];
//         setPages(snapshot);
//         pagesRef.current = snapshot;
//         return hist;
//       });
//       return nextIdx;
//     });
//   }, []);

//   const redo = useCallback(() => {
//     setHistoryIndex((prev) => {
//       setHistory((hist) => {
//         if (prev >= hist.length - 1) return hist;
//         const snapshot = hist[prev + 1] || [[]];
//         setPages(snapshot);
//         pagesRef.current = snapshot;
//         return hist;
//       });
//       return prev + 1;
//     });
//   }, []);

//   // Load template
//   useEffect(() => {
//     if (mode === 'uploaded') {
//       const raw = sessionStorage.getItem('extractedTemplate');
//       if (!raw) { toast.error('No template data found'); return; }
//       let data;
//       try { data = JSON.parse(raw); } catch { toast.error('Corrupted template data'); return; }

//       const els = Array.isArray(data.elements) ? data.elements : [];
//       const fixedEls = els.map((el, i) => ({
//         ...el,
//         zIndex: el.zIndex !== undefined ? el.zIndex : i,
//         visible: el.visible !== false,
//         opacity: el.opacity ?? 1,
//         rotation: el.rotation || 0,
//       }));

//       const initialPages = [fixedEls];
//       setPages(initialPages);
//       pagesRef.current = initialPages;
//       setCanvasSize(data.canvasSize || { width: 794, height: 1123 });
//       setBackground(data.background || { color: '#ffffff', image: null });
//       setTemplateName(data.templateName || 'Uploaded Template');
//       setHistory([JSON.parse(JSON.stringify(initialPages))]);
//       setHistoryIndex(0);
//       toast.success(`Loaded ${els.length} elements`);
//     } else if (mode === 'new') {
//       setPages([[]]);
//       pagesRef.current = [[]];
//       setTemplateName('New Template');
//       setHistory([[[]]]);
//       setHistoryIndex(0);
//     } else if (templateId) {
//       const raw = localStorage.getItem('tb_templates');
//       if (raw) {
//         try {
//           const templates = JSON.parse(raw);
//           const tpl = templates.find((t) => t.id === templateId);
//           if (tpl) {
//             const loadedPages = tpl.pages?.length > 0 ? tpl.pages : [tpl.elements || []];
//             setPages(loadedPages);
//             pagesRef.current = loadedPages;
//             setCanvasSize(tpl.canvasSize || { width: 794, height: 1123 });
//             setBackground(tpl.background || { color: '#ffffff', image: null });
//             setTemplateName(tpl.name);
//             setHistory([JSON.parse(JSON.stringify(loadedPages))]);
//             setHistoryIndex(0);
//           }
//         } catch (e) { console.error('Failed to load template:', e); }
//       }
//     }
//   }, [mode, templateId]);

//   const addPage = useCallback(() => {
//     const newPages = [...pagesRef.current, []];
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setActivePage(newPages.length - 1);
//     activePageRef.current = newPages.length - 1;
//     pushHistory(newPages);
//     toast.success(`Page ${newPages.length} added`);
//   }, [pushHistory]);

//   const deletePage = useCallback((idx) => {
//     if (pagesRef.current.length <= 1) { toast.error('Cannot delete the only page'); return; }
//     const newPages = pagesRef.current.filter((_, i) => i !== idx);
//     setPages(newPages);
//     pagesRef.current = newPages;
//     const nextPage = Math.min(activePageRef.current, newPages.length - 1);
//     setActivePage(nextPage);
//     activePageRef.current = nextPage;
//     pushHistory(newPages);
//     toast.success('Page deleted');
//   }, [pushHistory]);

//   const duplicatePage = useCallback((idx) => {
//     const newPages = [...pagesRef.current];
//     const clone = JSON.parse(JSON.stringify(newPages[idx])).map((el) => ({
//       ...el,
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
//     }));
//     newPages.splice(idx + 1, 0, clone);
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setActivePage(idx + 1);
//     activePageRef.current = idx + 1;
//     pushHistory(newPages);
//     toast.success('Page duplicated');
//   }, [pushHistory]);

//   const addElementFromDrop = useCallback((type, defaultProps, pixelX, pixelY) => {
//     const z = zoomRef.current;
//     const gs = gridSizeRef.current;
//     const snap = (v) => (snapRef.current ? Math.round(v / gs) * gs : v);
//     const canvasX = snap(pixelX / z - (defaultProps.width || 100) / 2);
//     const canvasY = snap(pixelY / z - (defaultProps.height || 50) / 2);
//     const currentPage = pagesRef.current[activePageRef.current] || [];
//     const maxZ = currentPage.reduce((m, el) => Math.max(m, el.zIndex || 0), 0);

//     const newEl = {
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
//       type, x: Math.max(0, canvasX), y: Math.max(0, canvasY),
//       width: defaultProps.width || 100, height: defaultProps.height || 50,
//       zIndex: type === 'text' ? maxZ + 100 : maxZ + 1,
//       rotation: 0, opacity: 1, visible: true, locked: false,
//       ...defaultProps,
//     };

//     const newPages = pagesRef.current.map((pg, i) =>
//       i === activePageRef.current ? [...pg, newEl] : pg
//     );
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setSelectedId(newEl.id);
//     pushHistory(newPages);
//   }, [pushHistory]);

//   const handleCanvasDrop = useCallback((item, pixelX, pixelY) => {
//     addElementFromDrop(item.type, item.defaultProps, pixelX, pixelY);
//     toast.success(`Added ${item.label}`);
//   }, [addElementFromDrop]);

//   const updateElement = useCallback((id, updates) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.map((el) => (el.id === id ? { ...el, ...updates } : el)) : pg
//       );
//       pagesRef.current = next;
//       return next;
//     });
//   }, []);

//   const updateElementAndSave = useCallback((id, updates) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.map((el) => (el.id === id ? { ...el, ...updates } : el)) : pg
//       );
//       pagesRef.current = next;
//       pushHistory(next);
//       return next;
//     });
//   }, [pushHistory]);

//   const deleteElement = useCallback((id) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.filter((el) => el.id !== id) : pg
//       );
//       pagesRef.current = next;
//       pushHistory(next);
//       return next;
//     });
//     setSelectedId((s) => (s === id ? null : s));
//   }, [pushHistory]);

//   const duplicateElement = useCallback((element) => {
//     const currentPage = pagesRef.current[activePageRef.current] || [];
//     const maxZ = currentPage.reduce((m, el) => Math.max(m, el.zIndex || 0), 0);
//     const newEl = {
//       ...element,
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
//       x: element.x + 20, y: element.y + 20, zIndex: maxZ + 1,
//     };
//     const newPages = pagesRef.current.map((pg, i) =>
//       i === activePageRef.current ? [...pg, newEl] : pg
//     );
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setSelectedId(newEl.id);
//     pushHistory(newPages);
//   }, [pushHistory]);

//   const bringToFront = useCallback((id) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const maxZ = Math.max(...pg.map((el) => el.zIndex || 0), 0);
//     updateElementAndSave(id, { zIndex: maxZ + 1 });
//   }, [updateElementAndSave]);

//   const sendToBack = useCallback((id) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const minZ = Math.min(...pg.map((el) => el.zIndex || 0), 0);
//     updateElementAndSave(id, { zIndex: minZ - 1 });
//   }, [updateElementAndSave]);

//   const alignElement = useCallback((id, alignType) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const el = pg.find((e) => e.id === id);
//     if (!el) return;
//     const { width: cw, height: ch } = canvasSize;
//     const m = {
//       left: { x: 0 }, right: { x: cw - el.width },
//       centerH: { x: (cw - el.width) / 2 }, top: { y: 0 },
//       bottom: { y: ch - el.height }, centerV: { y: (ch - el.height) / 2 },
//     };
//     if (m[alignType]) updateElementAndSave(id, m[alignType]);
//   }, [canvasSize, updateElementAndSave]);

//   const saveTemplate = useCallback(() => {
//     const allEls = pagesRef.current.flat();
//     if (allEls.length === 0) { toast.error('Add some elements first'); return; }
//     const templates = JSON.parse(localStorage.getItem('tb_templates') || '[]');
//     const newTemplate = {
//       id: templateId || Date.now().toString(),
//       name: templateName,
//       pages: pagesRef.current,
//       elements: allEls,
//       canvasSize,
//       background,
//       placeholders: [...new Set(
//         allEls
//           .filter((el) => el.isPlaceholder && isPlaceholderTag(el.content))
//           .map((el) => el.content)
//       )],
//       pageCount: pagesRef.current.length,
//       createdAt: new Date().toISOString(),
//     };
//     const idx = templates.findIndex((t) => t.id === templateId);
//     if (idx >= 0) {
//       templates[idx] = { ...templates[idx], ...newTemplate, id: templates[idx].id };
//     } else {
//       templates.push(newTemplate);
//     }
//     localStorage.setItem('tb_templates', JSON.stringify(templates));
//     setShowSaveSuccess(true);
//     toast.success('Template saved!');
//   }, [templateName, canvasSize, background, templateId]);

//   const exportHTML = useCallback(() => {
//     const pagesHTML = pagesRef.current.map((pg) => {
//       const elHTML = pg.map((el) => {
//         if (el.type === 'text') {
//           const txt = resolveDisplayText(el);
//           return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;font-family:${el.fontFamily};font-size:${el.fontSize}px;font-weight:${el.fontWeight};color:${el.fontColor};text-align:${el.textAlign};white-space:pre-wrap;word-break:break-word;">${txt}</div>`;
//         }
//         if (el.type === 'shape') return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background:${el.fillColor};border-radius:${el.borderRadius || 0}px;"></div>`;
//         if (el.type === 'line') return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background:${el.strokeColor || '#cbd5e1'};"></div>`;
//         if (el.type === 'image' && el.imageSrc) return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background-size:cover;background-image:url(${el.imageSrc});border-radius:${el.borderRadius || 0}px;"></div>`;
//         return '';
//       }).join('');
//       return `<div style="width:${canvasSize.width}px;height:${canvasSize.height}px;background-color:${background.color};position:relative;margin:40px auto;box-shadow:0 20px 40px rgba(0,0,0,0.2)">${elHTML}</div>`;
//     }).join('');
//     const html = `<!DOCTYPE html><html><head><title>${templateName}</title></head><body style="margin:0;background:#e2e8f0">${pagesHTML}</body></html>`;
//     const blob = new Blob([html], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${templateName}.html`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success('Exported as HTML');
//   }, [templateName, canvasSize, background]);

//   // ─── Preview with dummy data ──────────────────────────────────────────────
//   const handlePreview = useCallback(async () => {
//     const toastId = toast.loading('Generating preview…');
//     try {
//       const allElements = pagesRef.current.flat();
//       const res = await fetch(`${API_URL}/api/preview-dummy`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           elements: allElements,
//           templateName: templateName,
//           canvasWidth: canvasSize.width,
//         }),
//       });

//       if (!res.ok) throw new Error(`HTTP ${res.status}`);
//       const data = await res.json();

//       if (data.success && Array.isArray(data.elements)) {
//         // Rebuild pages structure from flat filled elements
//         const filledFlat = data.elements;
//         let offset = 0;
//         const filledPages = pagesRef.current.map((pg) => {
//           const slice = filledFlat.slice(offset, offset + pg.length);
//           offset += pg.length;
//           return slice;
//         });
//         setPreviewPages(filledPages);
//         toast.dismiss(toastId);
//       } else {
//         throw new Error('Invalid response from server');
//       }
//     } catch (e) {
//       toast.dismiss(toastId);
//       toast.error(`Preview failed: ${e.message}`);
//       // Fallback: show raw (unfilled) preview
//       setPreviewPages(null);
//     }
//     setShowPreview(true);
//   }, [templateName, canvasSize.width]);

//   const onDragStart = useCallback((e, element) => {
//     if (element.locked) return;
//     setDragging({
//       id: element.id,
//       startX: e.clientX, startY: e.clientY,
//       originalX: element.x, originalY: element.y,
//     });
//   }, []);

//   const onResizeStart = useCallback((e, element, direction) => {
//     setResizing({
//       id: element.id,
//       startX: e.clientX, startY: e.clientY,
//       originalWidth: element.width, originalHeight: element.height,
//       originalX: element.x, originalY: element.y,
//       direction,
//     });
//   }, []);

//   const onWheel = useCallback((e) => {
//     if (e.ctrlKey || e.metaKey) {
//       e.preventDefault();
//       setZoom((z) => Math.max(0.3, Math.min(3, z + (e.deltaY > 0 ? -0.05 : 0.05))));
//     } else if (e.shiftKey) {
//       e.preventDefault();
//       setPan((p) => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
//     }
//   }, []);

//   useEffect(() => {
//     const snap = (v, gs) => (snapRef.current ? Math.round(v / gs) * gs : v);
//     const handleMouseMove = (e) => {
//       const gs = gridSizeRef.current;
//       const z = zoomRef.current;
//       if (dragging) {
//         updateElement(dragging.id, {
//           x: snap(dragging.originalX + (e.clientX - dragging.startX) / z, gs),
//           y: snap(dragging.originalY + (e.clientY - dragging.startY) / z, gs),
//         });
//       }
//       if (resizing) {
//         const dx = (e.clientX - resizing.startX) / z;
//         const dy = (e.clientY - resizing.startY) / z;
//         let nw = resizing.originalWidth, nh = resizing.originalHeight;
//         let nx = resizing.originalX, ny = resizing.originalY;
//         if (resizing.direction.includes('e')) nw = Math.max(20, resizing.originalWidth + dx);
//         if (resizing.direction.includes('w')) { nw = Math.max(20, resizing.originalWidth - dx); nx = resizing.originalX + (resizing.originalWidth - nw); }
//         if (resizing.direction.includes('s')) nh = Math.max(20, resizing.originalHeight + dy);
//         if (resizing.direction.includes('n')) { nh = Math.max(20, resizing.originalHeight - dy); ny = resizing.originalY + (resizing.originalHeight - nh); }
//         updateElement(resizing.id, { width: snap(nw, gs), height: snap(nh, gs), x: snap(nx, gs), y: snap(ny, gs) });
//       }
//       if (isPanning) {
//         setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
//       }
//     };
//     const handleMouseUp = () => {
//       if (dragging || resizing) pushHistory(pagesRef.current);
//       setDragging(null);
//       setResizing(null);
//       setIsPanning(false);
//     };
//     window.addEventListener('mousemove', handleMouseMove);
//     window.addEventListener('mouseup', handleMouseUp);
//     return () => { window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseup', handleMouseUp); };
//   }, [dragging, resizing, isPanning, panStart, updateElement, pushHistory]);

//   useEffect(() => {
//     const onKey = (e) => {
//       if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
//       if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveTemplate(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 'd' && selectedId) {
//         e.preventDefault();
//         const el = (pagesRef.current[activePageRef.current] || []).find((e) => e.id === selectedId);
//         if (el) duplicateElement(el);
//       }
//       if (e.key === 'Delete' && selectedId) deleteElement(selectedId);
//       if (e.key === 'Escape') { setSelectedId(null); setEditingId(null); }
//     };
//     window.addEventListener('keydown', onKey);
//     return () => window.removeEventListener('keydown', onKey);
//   }, [undo, redo, saveTemplate, selectedId, duplicateElement, deleteElement]);

//   const selectedElement = elements.find((el) => el.id === selectedId);
//   const highlightedIds = hoveredPlaceholder
//     ? new Set(elements.filter((el) => el.content === hoveredPlaceholder).map((el) => el.id))
//     : new Set();
//   const allPlaceholders = new Set(
//     pages.flat()
//       .filter((el) => el.isPlaceholder && isPlaceholderTag(el.content))
//       .map((el) => el.content)
//   );
//   const gridPattern = showGrid
//     ? `url("data:image/svg+xml,%3Csvg width='${gridSize * zoom}' height='${gridSize * zoom}' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M ${gridSize * zoom} 0 L 0 0 0 ${gridSize * zoom}' fill='none' stroke='rgba(56,189,248,0.15)' stroke-width='0.5'/%3E%3C/svg%3E")`
//     : 'none';

//   const groups = [...new Set(SIDEBAR_ITEMS.map((i) => i.group))];

//   return (
//     <DndProvider backend={HTML5Backend}>
//       <div style={styles.app}>
//         <Toaster position="bottom-right" />

//         {/* Preview Modal */}
//         {showPreview && (
//           <PreviewModal
//             pages={previewPages || pages}
//             canvasSize={canvasSize}
//             background={background}
//             templateName={templateName}
//             onClose={() => { setShowPreview(false); setPreviewPages(null); }}
//           />
//         )}

//         {showSaveSuccess && (
//           <SaveSuccessModal
//             templateName={templateName}
//             onClose={() => setShowSaveSuccess(false)}
//             onGoGallery={() => { setShowSaveSuccess(false); navigate('/templates'); }}
//             onPreview={() => { setShowSaveSuccess(false); handlePreview(); }}
//           />
//         )}

//         {/* Top Toolbar */}
//         <div style={styles.topToolbar}>
//           <div style={styles.logoSection}>
//             <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
//             <input
//               value={templateName}
//               onChange={(e) => setTemplateName(e.target.value)}
//               style={styles.templateNameInput}
//             />
//           </div>
//           <div style={styles.toolsSection}>
//             <button style={styles.iconBtn} onClick={undo} title="Undo (Ctrl+Z)">↩</button>
//             <button style={styles.iconBtn} onClick={redo} title="Redo (Ctrl+Y)">↪</button>
//             <div style={styles.divider} />
//             <button style={styles.iconBtn} onClick={() => setZoom((z) => Math.max(0.3, z - 0.1))}>−</button>
//             <span style={styles.zoomValue}>{Math.round(zoom * 100)}%</span>
//             <button style={styles.iconBtn} onClick={() => setZoom((z) => Math.min(3, z + 0.1))}>+</button>
//             <button style={styles.iconBtn} onClick={() => { setZoom(0.72); setPan({ x: 0, y: 0 }); }}>⊡</button>
//             <div style={styles.divider} />
//             <button style={{ ...styles.iconBtn, background: showGrid ? '#3b82f6' : 'transparent', color: showGrid ? '#fff' : '#94a3b8' }} onClick={() => setShowGrid((v) => !v)}>⊞</button>
//             <button style={{ ...styles.iconBtn, background: snapEnabled ? '#3b82f6' : 'transparent', color: snapEnabled ? '#fff' : '#94a3b8' }} onClick={() => setSnapEnabled((v) => !v)}>⊹</button>
//             <div style={styles.divider} />
//             <button style={{ ...styles.iconBtn, fontSize: 12, width: 'auto', padding: '0 8px', color: '#94a3b8' }} onClick={addPage} title="Add Page">+ Page</button>
//             <span style={{ color: '#64748b', fontSize: 11, padding: '0 4px' }}>{activePage + 1}/{pages.length}</span>
//           </div>
//           <div style={styles.actionsSection}>
//             <button style={styles.actionBtn} onClick={handlePreview}>Preview</button>
//             <button style={styles.actionBtn} onClick={exportHTML}>HTML</button>
//             <button style={styles.actionBtn} onClick={() => window.print()}>PDF</button>
//             <button style={{ ...styles.actionBtn, background: '#10b981', fontWeight: 700 }} onClick={saveTemplate}>Save Template</button>
//           </div>
//         </div>

//         {/* Main Content */}
//         <div style={styles.mainContent}>
//           {/* Left Sidebar */}
//           <div style={styles.leftSidebar}>
//             <div style={styles.sidebarTabs}>
//               {['elements', 'layers', 'themes'].map((tab) => (
//                 <button
//                   key={tab}
//                   style={{ ...styles.sidebarTab, background: activeTab === tab ? '#fff' : 'transparent', color: activeTab === tab ? '#3b82f6' : '#64748b' }}
//                   onClick={() => setActiveTab(tab)}
//                 >
//                   {tab === 'layers' ? `Layers (${elements.length})` : tab.charAt(0).toUpperCase() + tab.slice(1)}
//                 </button>
//               ))}
//             </div>
//             <div style={styles.sidebarContent}>
//               {activeTab === 'elements' && (
//                 <div>
//                   {allPlaceholders.size > 0 && (
//                     <div style={styles.onCanvasBanner}>
//                       <span style={{ fontSize: 11, fontWeight: 600, color: '#0e7490' }}>
//                         {allPlaceholders.size} placeholder{allPlaceholders.size > 1 ? 's' : ''} on canvas
//                       </span>
//                       <span style={{ fontSize: 10, color: '#64748b' }}>Hover to highlight</span>
//                     </div>
//                   )}
//                   {groups.map((group) => (
//                     <div key={group}>
//                       <div style={styles.sectionTitle}>{group}</div>
//                       <div style={styles.draggableGrid}>
//                         {SIDEBAR_ITEMS.filter((i) => i.group === group).map((item) => (
//                           <DraggableItem
//                             key={item.label}
//                             item={item}
//                             isOnCanvas={item.placeholder ? allPlaceholders.has(item.placeholder) : false}
//                             onMouseEnter={() => item.placeholder && setHoveredPlaceholder(item.placeholder)}
//                             onMouseLeave={() => setHoveredPlaceholder(null)}
//                           />
//                         ))}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}

//               {activeTab === 'layers' && (
//                 <div>
//                   <div style={styles.layerControls}>
//                     <span>{elements.length} elements · Page {activePage + 1}</span>
//                     <button style={styles.clearBtn} onClick={() => {
//                       if (window.confirm('Clear this page?')) {
//                         const newPages = [...pagesRef.current];
//                         newPages[activePageRef.current] = [];
//                         setPages(newPages);
//                         pagesRef.current = newPages;
//                         setSelectedId(null);
//                         pushHistory(newPages);
//                       }
//                     }}>Clear Page</button>
//                   </div>
//                   {[...elements]
//                     .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))
//                     .map((el) => (
//                       <div
//                         key={el.id}
//                         style={{
//                           ...styles.layerItem,
//                           background: selectedId === el.id ? '#eff6ff' : highlightedIds.has(el.id) ? '#fef9c3' : 'transparent',
//                           border: selectedId === el.id ? '1px solid #3b82f6' : highlightedIds.has(el.id) ? '1px solid #f59e0b' : '1px solid transparent',
//                         }}
//                         onClick={() => setSelectedId(el.id)}
//                       >
//                         <span style={styles.layerIcon}>{el.type === 'text' ? 'T' : el.type === 'image' ? 'I' : 'S'}</span>
//                         <span style={styles.layerName}>{resolveDisplayText(el).slice(0, 20) || el.type}</span>
//                         <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); updateElement(el.id, { visible: !el.visible }); }}>
//                           {el.visible !== false ? '👁' : '🙈'}
//                         </button>
//                         <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); deleteElement(el.id); }}>🗑</button>
//                       </div>
//                     ))}
//                 </div>
//               )}

//               {activeTab === 'themes' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Canvas Background</div>
//                   <input type="color" value={background.color} onChange={(e) => setBackground({ ...background, color: e.target.value, image: null })} style={styles.colorPicker} />
//                   <label style={styles.uploadLabel}>
//                     Background Image
//                     <input type="file" accept="image/*" hidden onChange={(e) => {
//                       const file = e.target.files[0];
//                       if (file) { const r = new FileReader(); r.onload = (ev) => setBackground({ color: '#ffffff', image: ev.target.result }); r.readAsDataURL(file); }
//                     }} />
//                   </label>
//                   <button style={styles.resetBtn} onClick={() => setBackground({ color: '#ffffff', image: null })}>Reset Background</button>
//                   <div style={styles.sectionTitle}>Theme Presets</div>
//                   {THEMES.map((theme, i) => (
//                     <button key={i} style={styles.themeBtn} onClick={() => setBackground({ color: theme.bg, image: null })}>
//                       <div style={{ display: 'flex', gap: 4 }}>
//                         <span style={{ width: 20, height: 20, background: theme.bg, borderRadius: 4, border: '1px solid #ddd' }} />
//                       </div>
//                       <span style={{ fontSize: 12, color: '#334155' }}>{theme.name}</span>
//                     </button>
//                   ))}
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Page Panel */}
//           <div style={styles.pagePanel}>
//             <div style={{ padding: '8px 6px 4px', fontSize: 10, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Pages</div>
//             <div style={{ flex: 1, overflowY: 'auto', padding: '4px 6px' }}>
//               {pages.map((pg, i) => (
//                 <PageThumbnail
//                   key={i} page={pg} pageIndex={i} isActive={activePage === i}
//                   canvasSize={canvasSize} background={background}
//                   onClick={() => { setActivePage(i); activePageRef.current = i; setSelectedId(null); }}
//                 />
//               ))}
//             </div>
//             <button onClick={addPage} style={{ margin: '6px', padding: '7px 0', background: '#1e3a5f', border: '1px dashed #3b82f6', borderRadius: 6, color: '#38bdf8', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
//               + Add Page
//             </button>
//           </div>

//           {/* Canvas Area */}
//           <CanvasDropZone
//             onDrop={handleCanvasDrop}
//             onCanvasClick={(e) => {
//               if (e.button === 1 || e.altKey) {
//                 setIsPanning(true);
//                 setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
//                 e.preventDefault();
//               }
//             }}
//             onWheel={onWheel}
//             canvasRectRef={canvasRectRef}
//             style={styles.canvasArea}
//           >
//             <div
//               style={{
//                 transform: `translate(${pan.x}px,${pan.y}px)`,
//                 width: canvasSize.width * zoom,
//                 height: canvasSize.height * zoom,
//                 margin: '40px auto',
//                 backgroundColor: background.image ? 'transparent' : (background.color || '#ffffff'),
//                 backgroundImage: background.image ? `url(${background.image})` : gridPattern,
//                 backgroundSize: background.image ? 'cover' : 'auto',
//                 backgroundPosition: background.image ? 'center' : '0 0',
//                 backgroundRepeat: 'no-repeat',
//                 boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
//                 position: 'relative',
//                 flexShrink: 0,
//               }}
//               onMouseDown={(e) => { if (e.target === e.currentTarget) { setSelectedId(null); setEditingId(null); } }}
//             >
//               {elements
//                 .filter((el) => el.visible !== false)
//                 .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                 .map((el) => (
//                   <CanvasElement
//                     key={el.id}
//                     element={el}
//                     isSelected={selectedId === el.id}
//                     isHighlighted={highlightedIds.has(el.id)}
//                     zoom={zoom}
//                     onSelect={setSelectedId}
//                     onDragStart={onDragStart}
//                     onResizeStart={onResizeStart}
//                     onDoubleClick={(id, content) => { setEditingId(id); setEditContent(content || ''); }}
//                     editingId={editingId}
//                     editContent={editContent}
//                     setEditContent={setEditContent}
//                     onEditBlur={() => {
//                       if (editingId) { updateElementAndSave(editingId, { content: editContent }); setEditingId(null); }
//                     }}
//                   />
//                 ))}
//             </div>
//             <div style={styles.canvasInfo}>
//               {canvasSize.width}×{canvasSize.height} · {Math.round(zoom * 100)}% · {elements.length} elements · Page {activePage + 1}/{pages.length}
//             </div>
//           </CanvasDropZone>

//           {/* Right Sidebar */}
//           <div style={styles.rightSidebar}>
//             <div style={styles.sidebarTabs}>
//               {['properties', 'canvas'].map((tab) => (
//                 <button
//                   key={tab}
//                   style={{ ...styles.sidebarTab, background: rightPanelTab === tab ? '#fff' : 'transparent', color: rightPanelTab === tab ? '#3b82f6' : '#64748b' }}
//                   onClick={() => setRightPanelTab(tab)}
//                 >
//                   {tab.charAt(0).toUpperCase() + tab.slice(1)}
//                 </button>
//               ))}
//             </div>
//             <div style={styles.sidebarContent}>
//               {rightPanelTab === 'properties' && !selectedElement && (
//                 <div style={styles.noSelection}>
//                   <div style={{ fontSize: 48, marginBottom: 16 }}>⊡</div>
//                   <p>Select an element to edit its properties</p>
//                 </div>
//               )}

//               {rightPanelTab === 'properties' && selectedElement && (
//                 <div>
//                   <div style={styles.propertyHeader}>
//                     <span style={styles.propertyType}>
//                       {selectedElement.type}
//                       {selectedElement.isPlaceholder && isPlaceholderTag(selectedElement.content) && ' · placeholder'}
//                     </span>
//                     <div>
//                       <button style={styles.propertyIconBtn} onClick={() => duplicateElement(selectedElement)} title="Duplicate">⧉</button>
//                       <button style={styles.propertyIconBtn} onClick={() => deleteElement(selectedId)} title="Delete">🗑</button>
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Position & Size</div>
//                     <div style={styles.propGrid}>
//                       {[['X', 'x'], ['Y', 'y'], ['W', 'width'], ['H', 'height']].map(([label, key]) => (
//                         <React.Fragment key={key}>
//                           <label>{label}</label>
//                           <input type="number" value={Math.round(selectedElement[key] || 0)} onChange={(e) => updateElementAndSave(selectedId, { [key]: Number(e.target.value) })} style={styles.propertyInput} />
//                         </React.Fragment>
//                       ))}
//                     </div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Rotation: {selectedElement.rotation || 0}°</div>
//                       <input type="range" min="-180" max="180" value={selectedElement.rotation || 0} onChange={(e) => updateElement(selectedId, { rotation: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Opacity: {Math.round((selectedElement.opacity ?? 1) * 100)}%</div>
//                       <input type="range" min="0" max="100" value={(selectedElement.opacity ?? 1) * 100} onChange={(e) => updateElement(selectedId, { opacity: Number(e.target.value) / 100 })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Align</div>
//                     <div style={styles.alignGrid}>
//                       {[['left', 'Left'], ['centerH', 'Center H'], ['right', 'Right'], ['top', 'Top'], ['centerV', 'Center V'], ['bottom', 'Bottom']].map(([type, label]) => (
//                         <button key={type} style={styles.alignBtn} onClick={() => alignElement(selectedId, type)} title={label}>{label}</button>
//                       ))}
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Layer Order</div>
//                     <div style={styles.layerOrderGrid}>
//                       <button style={styles.layerOrderBtn} onClick={() => bringToFront(selectedId)}>Bring to Front</button>
//                       <button style={styles.layerOrderBtn} onClick={() => updateElementAndSave(selectedId, { zIndex: (selectedElement.zIndex || 0) + 1 })}>Move Forward</button>
//                       <button style={styles.layerOrderBtn} onClick={() => updateElementAndSave(selectedId, { zIndex: Math.max(0, (selectedElement.zIndex || 0) - 1) })}>Move Backward</button>
//                       <button style={styles.layerOrderBtn} onClick={() => sendToBack(selectedId)}>Send to Back</button>
//                     </div>
//                   </div>

//                   {selectedElement.type === 'text' && (
//                     <>
//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Typography</div>
//                         <div style={styles.propLabel}>Font Family</div>
//                         <select value={selectedElement.fontFamily || 'Arial'} onChange={(e) => updateElementAndSave(selectedId, { fontFamily: e.target.value })} style={styles.propertySelect}>
//                           {FONT_FAMILIES.map((f) => <option key={f} value={f}>{f}</option>)}
//                         </select>
//                         <div style={styles.propGrid}>
//                           <label>Size</label>
//                           <input type="number" value={selectedElement.fontSize || 14} onChange={(e) => updateElementAndSave(selectedId, { fontSize: Number(e.target.value) })} style={styles.propertyInput} />
//                           <label>Weight</label>
//                           <select value={selectedElement.fontWeight || '400'} onChange={(e) => updateElementAndSave(selectedId, { fontWeight: e.target.value })} style={styles.propertySelect}>
//                             {FONT_WEIGHTS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
//                           </select>
//                         </div>
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.fontColor || '#1e293b'} onChange={(e) => updateElementAndSave(selectedId, { fontColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Text Align</div>
//                         <div style={styles.alignGrid}>
//                           {TEXT_ALIGNS.map((a) => (
//                             <button key={a.value} style={{ ...styles.alignBtn, background: selectedElement.textAlign === a.value ? '#3b82f6' : '#f1f5f9', color: selectedElement.textAlign === a.value ? '#fff' : '#475569' }} onClick={() => updateElementAndSave(selectedId, { textAlign: a.value })}>
//                               {a.label}
//                             </button>
//                           ))}
//                         </div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Line Height: {selectedElement.lineHeight || 1.4}</div>
//                           <input type="range" min="0.8" max="2.5" step="0.1" value={selectedElement.lineHeight || 1.4} onChange={(e) => updateElement(selectedId, { lineHeight: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Letter Spacing: {selectedElement.letterSpacing || 0}px</div>
//                           <input type="range" min="-2" max="5" step="0.5" value={selectedElement.letterSpacing || 0} onChange={(e) => updateElement(selectedId, { letterSpacing: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Content</div>
//                         <textarea
//                           value={selectedElement.content || ''}
//                           onChange={(e) => updateElement(selectedId, { content: e.target.value })}
//                           onBlur={() => pushHistory(pagesRef.current)}
//                           rows={4}
//                           style={styles.textarea}
//                         />
//                         <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginTop: 8 }}>
//                           <input type="checkbox" checked={selectedElement.isPlaceholder || false} onChange={(e) => updateElementAndSave(selectedId, { isPlaceholder: e.target.checked })} />
//                           Is Placeholder
//                         </label>
//                       </div>
//                     </>
//                   )}

//                   {selectedElement.type === 'shape' && (
//                     <div style={styles.propSection}>
//                       <div style={styles.propSectionTitle}>Fill & Stroke</div>
//                       <div style={styles.propLabel}>Fill Color</div>
//                       <input type="color" value={selectedElement.fillColor || '#3b82f6'} onChange={(e) => updateElementAndSave(selectedId, { fillColor: e.target.value })} style={styles.colorPickerSmall} />
//                       <div style={styles.propLabel}>Stroke Color</div>
//                       <input type="color" value={selectedElement.strokeColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { strokeColor: e.target.value })} style={styles.colorPickerSmall} />
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Stroke Width: {selectedElement.strokeWidth || 0}px</div>
//                         <input type="range" min="0" max="10" value={selectedElement.strokeWidth || 0} onChange={(e) => updateElement(selectedId, { strokeWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Border Radius: {selectedElement.borderRadius || 0}px</div>
//                         <input type="range" min="0" max="200" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                     </div>
//                   )}

//                   {selectedElement.type === 'line' && (
//                     <div style={styles.propSection}>
//                       <div style={styles.propSectionTitle}>Line</div>
//                       <div style={styles.propLabel}>Color</div>
//                       <input type="color" value={selectedElement.strokeColor || '#cbd5e1'} onChange={(e) => updateElementAndSave(selectedId, { strokeColor: e.target.value })} style={styles.colorPickerSmall} />
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Thickness: {selectedElement.strokeWidth || 2}px</div>
//                         <input type="range" min="1" max="10" value={selectedElement.strokeWidth || 2} onChange={(e) => updateElement(selectedId, { strokeWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                     </div>
//                   )}

//                   {selectedElement.type === 'image' && (
//                     <div style={styles.propSection}>
//                       <div style={styles.propSectionTitle}>Image</div>
//                       <label style={{ ...styles.uploadLabel, marginBottom: 12 }}>
//                         Choose File
//                         <input type="file" accept="image/*" hidden onChange={(e) => {
//                           const file = e.target.files[0];
//                           if (file) { const r = new FileReader(); r.onload = (ev) => updateElementAndSave(selectedId, { imageSrc: ev.target.result }); r.readAsDataURL(file); }
//                         }} />
//                       </label>
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Border Radius: {selectedElement.borderRadius || 0}px</div>
//                         <input type="range" min="0" max="200" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                     </div>
//                   )}

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Border</div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Width: {selectedElement.borderWidth || 0}px</div>
//                       <input type="range" min="0" max="10" value={selectedElement.borderWidth || 0} onChange={(e) => updateElement(selectedId, { borderWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                     {selectedElement.borderWidth > 0 && (
//                       <>
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.borderColor || '#cccccc'} onChange={(e) => updateElementAndSave(selectedId, { borderColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Style</div>
//                         <select value={selectedElement.borderStyle || 'solid'} onChange={(e) => updateElementAndSave(selectedId, { borderStyle: e.target.value })} style={styles.propertySelect}>
//                           {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                         </select>
//                       </>
//                     )}
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Shadow</div>
//                     {[['shadowX', 'X Offset'], ['shadowY', 'Y Offset'], ['shadowBlur', 'Blur']].map(([key, label]) => (
//                       <div key={key} style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>{label}: {selectedElement[key] || 0}px</div>
//                         <input type="range" min={key === 'shadowBlur' ? 0 : -20} max={key === 'shadowBlur' ? 30 : 20} value={selectedElement[key] || 0} onChange={(e) => updateElement(selectedId, { [key]: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                     ))}
//                     <div style={styles.propLabel}>Color</div>
//                     <input type="color" value={selectedElement.shadowColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { shadowColor: e.target.value })} style={styles.colorPickerSmall} />
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Padding</div>
//                     <div style={styles.propGrid}>
//                       {[['Top', 'paddingTop'], ['Right', 'paddingRight'], ['Bottom', 'paddingBottom'], ['Left', 'paddingLeft']].map(([label, key]) => (
//                         <React.Fragment key={key}>
//                           <label>{label}</label>
//                           <input type="number" value={selectedElement[key] || 0} onChange={(e) => updateElementAndSave(selectedId, { [key]: Number(e.target.value) })} style={styles.propertyInput} />
//                         </React.Fragment>
//                       ))}
//                     </div>
//                   </div>
//                 </div>
//               )}

//               {rightPanelTab === 'canvas' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Page Size</div>
//                   <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 8, marginBottom: 16 }}>
//                     {Object.keys(PAGE_SIZES).map((key) => (
//                       <button key={key} style={{ padding: '8px', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 500, background: canvasSize.width === PAGE_SIZES[key].width ? '#3b82f6' : '#f1f5f9', color: canvasSize.width === PAGE_SIZES[key].width ? '#fff' : '#475569' }} onClick={() => setCanvasSize(PAGE_SIZES[key])}>
//                         {PAGE_SIZES[key].label}
//                       </button>
//                     ))}
//                   </div>
//                   <div style={styles.propGrid}>
//                     <label>Width</label>
//                     <input type="number" value={canvasSize.width} onChange={(e) => setCanvasSize((s) => ({ ...s, width: Number(e.target.value) }))} style={styles.propertyInput} />
//                     <label>Height</label>
//                     <input type="number" value={canvasSize.height} onChange={(e) => setCanvasSize((s) => ({ ...s, height: Number(e.target.value) }))} style={styles.propertyInput} />
//                   </div>

//                   <div style={styles.sectionTitle}>Pages ({pages.length})</div>
//                   <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
//                     {pages.map((_, i) => (
//                       <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: activePage === i ? '#eff6ff' : '#f8fafc', borderRadius: 8, border: activePage === i ? '1px solid #3b82f6' : '1px solid #e2e8f0', cursor: 'pointer' }} onClick={() => { setActivePage(i); activePageRef.current = i; setSelectedId(null); }}>
//                         <span style={{ fontSize: 13 }}>📄</span>
//                         <span style={{ flex: 1, fontSize: 12, color: activePage === i ? '#1d4ed8' : '#334155', fontWeight: activePage === i ? 600 : 400 }}>Page {i + 1} · {pages[i].length} elements</span>
//                         <button onClick={(e) => { e.stopPropagation(); duplicatePage(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#64748b' }}>⧉</button>
//                         <button onClick={(e) => { e.stopPropagation(); deletePage(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#ef4444' }}>🗑</button>
//                       </div>
//                     ))}
//                     <button onClick={addPage} style={{ padding: '8px', background: '#f0f9ff', border: '1px dashed #3b82f6', borderRadius: 8, color: '#3b82f6', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>+ Add New Page</button>
//                   </div>

//                   <div style={styles.sectionTitle}>Grid</div>
//                   <div style={styles.propGrid}>
//                     <label>Size</label>
//                     <input type="number" value={gridSize} onChange={(e) => setGridSize(Number(e.target.value))} style={styles.propertyInput} />
//                   </div>

//                   <div style={styles.sectionTitle}>Export</div>
//                   <button style={styles.exportBtn} onClick={exportHTML}>Export as HTML</button>
//                   <button style={styles.exportBtn} onClick={() => window.print()}>Print / PDF</button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         <style>{`
//           @media print {
//             .top-toolbar, .left-sidebar, .right-sidebar, .page-panel { display: none !important; }
//             .canvas-area { padding: 0 !important; background: white !important; }
//           }
//         `}</style>
//       </div>
//     </DndProvider>
//   );
// }

// const styles = {
//   app: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif' },
//   topToolbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', height: 56, background: '#1e293b', borderBottom: '1px solid #334155', flexShrink: 0 },
//   logoSection: { display: 'flex', alignItems: 'center', gap: 12 },
//   logo: { fontSize: 28, cursor: 'pointer', color: '#38bdf8' },
//   templateNameInput: { background: 'transparent', border: 'none', color: '#f1f5f9', fontSize: 14, fontWeight: 500, outline: 'none', width: 200 },
//   toolsSection: { display: 'flex', alignItems: 'center', gap: 4, background: '#0f172a', padding: '4px 8px', borderRadius: 8 },
//   actionsSection: { display: 'flex', gap: 8 },
//   iconBtn: { width: 32, height: 32, borderRadius: 6, border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' },
//   actionBtn: { padding: '6px 12px', borderRadius: 6, border: 'none', background: '#334155', color: '#f1f5f9', cursor: 'pointer', fontSize: 12, fontWeight: 500 },
//   divider: { width: 1, height: 24, background: '#334155', margin: '0 4px' },
//   zoomValue: { color: '#94a3b8', fontSize: 12, minWidth: 45, textAlign: 'center' },
//   mainContent: { display: 'flex', flex: 1, overflow: 'hidden' },
//   leftSidebar: { width: 256, background: '#f8fafc', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0 },
//   pagePanel: { width: 100, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' },
//   rightSidebar: { width: 280, background: '#ffffff', borderLeft: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto' },
//   sidebarTabs: { display: 'flex', borderBottom: '1px solid #e2e8f0', padding: '0 8px' },
//   sidebarTab: { flex: 1, padding: '10px 8px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12, fontWeight: 500, borderRadius: '8px 8px 0 0' },
//   sidebarContent: { flex: 1, overflowY: 'auto', padding: 16 },
//   sectionTitle: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '16px 0 8px', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' },
//   draggableGrid: { display: 'grid', gridTemplateColumns: '1fr', gap: 6, marginBottom: 8 },
//   canvasArea: { flex: 1, background: '#cbd5e1', overflow: 'auto', position: 'relative', cursor: 'default' },
//   canvasInfo: { position: 'fixed', bottom: 12, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.65)', color: '#fff', padding: '4px 14px', borderRadius: 20, fontSize: 11, pointerEvents: 'none' },
//   onCanvasBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 8, marginBottom: 12 },
//   layerControls: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 12, color: '#64748b' },
//   clearBtn: { padding: '4px 8px', background: '#fee2e2', border: 'none', borderRadius: 4, color: '#ef4444', cursor: 'pointer', fontSize: 10 },
//   layerItem: { display: 'flex', alignItems: 'center', gap: 8, padding: '8px', borderRadius: 6, marginBottom: 4, cursor: 'pointer', transition: 'all 0.15s' },
//   layerIcon: { fontSize: 12, fontWeight: 600, width: 20 },
//   layerName: { flex: 1, fontSize: 12, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
//   layerBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, opacity: 0.6, padding: '2px 4px' },
//   propertyHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #e2e8f0' },
//   propertyType: { fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' },
//   propertyIconBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, padding: '4px' },
//   propertyInput: { width: '100%', padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, boxSizing: 'border-box' },
//   propertySelect: { width: '100%', padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, background: '#fff', marginBottom: 8 },
//   rangeInput: { width: '100%', margin: '4px 0 10px' },
//   colorPicker: { width: '100%', height: 40, border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', marginBottom: 12 },
//   colorPickerSmall: { width: '100%', height: 32, border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', marginBottom: 10 },
//   alignGrid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4, marginBottom: 12 },
//   alignBtn: { padding: '6px', border: '1px solid #e2e8f0', borderRadius: 4, background: '#f8fafc', cursor: 'pointer', fontSize: 11 },
//   layerOrderGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4 },
//   layerOrderBtn: { padding: '6px', border: '1px solid #e2e8f0', borderRadius: 4, background: '#f8fafc', cursor: 'pointer', fontSize: 11 },
//   exportBtn: { width: '100%', padding: '10px', marginBottom: 8, background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 12 },
//   uploadLabel: { display: 'block', padding: '10px', background: '#eff6ff', border: '1px dashed #3b82f6', borderRadius: 8, textAlign: 'center', cursor: 'pointer', fontSize: 12, color: '#3b82f6', marginBottom: 8 },
//   resetBtn: { width: '100%', padding: '8px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 11, marginBottom: 16 },
//   themeBtn: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', width: '100%', marginBottom: 8 },
//   noSelection: { textAlign: 'center', padding: 60, color: '#94a3b8' },
//   propSection: { marginBottom: 20 },
//   propSectionTitle: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '0 0 8px', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' },
//   propGrid: { display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 12px', alignItems: 'center', marginBottom: 12, fontSize: 12, color: '#475569' },
//   propLabel: { fontSize: 11, color: '#64748b', marginBottom: 2 },
//   textarea: { width: '100%', padding: '8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, resize: 'vertical', fontFamily: 'monospace', boxSizing: 'border-box' },
// };

// export default TemplateBuilder;


// // components/TemplateBuilder.jsx
// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { DndProvider, useDrag, useDrop } from 'react-dnd';
// import { HTML5Backend } from 'react-dnd-html5-backend';
// import toast, { Toaster } from 'react-hot-toast';

// const API_URL = 'http://localhost:8000';

// // ─── Placeholder helpers ──────────────────────────────────────────────────────
// const PLACEHOLDER_DISPLAY_MAP = {
//   '{{name}}': 'Name',
//   '{{title}}': 'Title',
//   '{{contact}}': 'Contact',
//   '{{professional_summary}}': 'Professional Summary',
//   '{{skills}}': 'Skills',
//   '{{experience}}': 'Experience',
//   '{{education}}': 'Education',
//   '{{projects}}': 'Projects',
//   '{{certifications}}': 'Certifications',
//   '{{languages}}': 'Languages',
//   '{{content}}': 'Content',
//   '{{section}}': 'Section',
//   '{{preamble}}': 'Header',
// };

// const isPlaceholderTag = (s) =>
//   typeof s === 'string' && s.startsWith('{{') && s.endsWith('}}');

// const getPlaceholderDisplay = (content) => {
//   if (!content || typeof content !== 'string') return content;
//   if (isPlaceholderTag(content)) {
//     return PLACEHOLDER_DISPLAY_MAP[content] || content.slice(2, -2).replace(/_/g, ' ');
//   }
//   return content;
// };

// // Resolve what text to actually render for a canvas element
// function resolveDisplayText(el) {
//   const raw = el.content || '';
//   if (el.isPlaceholder && isPlaceholderTag(raw)) {
//     return getPlaceholderDisplay(raw);
//   }
//   if (raw && !isPlaceholderTag(raw)) return raw;
//   return getPlaceholderDisplay(raw) || '';
// }

// // ─── Constants ────────────────────────────────────────────────────────────────
// const FONT_FAMILIES = [
//   'Arial', 'Georgia', 'Times New Roman', 'Helvetica', 'Verdana',
//   'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins',
//   'Playfair Display', 'Merriweather', 'Courier New', 'Inter',
//   'Comic Neue', 'Nunito', 'Raleway', 'Oswald', 'Roboto Mono',
// ];

// const FONT_WEIGHTS = [
//   { value: '100', label: 'Thin (100)' }, { value: '200', label: 'Extra Light (200)' },
//   { value: '300', label: 'Light (300)' }, { value: '400', label: 'Regular (400)' },
//   { value: '500', label: 'Medium (500)' }, { value: '600', label: 'Semi Bold (600)' },
//   { value: '700', label: 'Bold (700)' }, { value: '800', label: 'Extra Bold (800)' },
//   { value: '900', label: 'Black (900)' },
// ];

// const TEXT_ALIGNS = [
//   { value: 'left', label: 'Left', icon: '⬅️' },
//   { value: 'center', label: 'Center', icon: '↔️' },
//   { value: 'right', label: 'Right', icon: '➡️' },
//   { value: 'justify', label: 'Justify', icon: '⬍' },
// ];

// const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset'];

// const PAGE_SIZES = {
//   A4: { width: 794, height: 1123, label: 'A4' },
//   Letter: { width: 816, height: 1056, label: 'Letter' },
//   Legal: { width: 816, height: 1404, label: 'Legal' },
//   Square: { width: 800, height: 800, label: 'Square' },
//   Social: { width: 1080, height: 1080, label: 'Social (1:1)' },
//   Banner: { width: 1200, height: 628, label: 'Banner (1.91:1)' },
// };

// const THEMES = [
//   { name: 'Classic White', bg: '#ffffff', textColor: '#1e293b' },
//   { name: 'Dark Professional', bg: '#1e293b', textColor: '#f1f5f9' },
//   { name: 'Elegant Ivory', bg: '#fef3c7', textColor: '#78350f' },
//   { name: 'Modern Teal', bg: '#f0fdfa', textColor: '#134e4a' },
//   { name: 'Executive Blue', bg: '#0f172a', textColor: '#f8fafc' },
//   { name: 'Soft Pink', bg: '#fdf2f8', textColor: '#831843' },
//   { name: 'Minimal Gray', bg: '#f8fafc', textColor: '#0f172a' },
//   { name: 'Bold Dark', bg: '#000000', textColor: '#ffffff' },
// ];

// // Sidebar items with enhanced design tools
// const SIDEBAR_ITEMS = [
//   { group: 'Resume Fields', type: 'text', label: 'Name', placeholder: '{{name}}', defaultProps: { content: '{{name}}', isPlaceholder: true, fontSize: 16, fontWeight: '700', fontFamily: 'Georgia', fontColor: '#000000', width: 300, height: 48 } },
//   { group: 'Resume Fields', type: 'text', label: 'Title', placeholder: '{{title}}', defaultProps: { content: '{{title}}', isPlaceholder: true, fontSize: 16, fontWeight: '500', fontFamily: 'Arial', fontColor: '#000000', width: 300, height: 36 } },
//   { group: 'Resume Fields', type: 'text', label: 'Contact', placeholder: '{{contact}}', defaultProps: { content: '{{contact}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 30 } },
//   { group: 'Resume Fields', type: 'text', label: 'Summary', placeholder: '{{professional_summary}}', defaultProps: { content: '{{professional_summary}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 100 } },
//   { group: 'Resume Fields', type: 'text', label: 'Skills', placeholder: '{{skills}}', defaultProps: { content: '{{skills}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 300, height: 80 } },
//   { group: 'Resume Fields', type: 'text', label: 'Experience', placeholder: '{{experience}}', defaultProps: { content: '{{experience}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 450, height: 200 } },
//   { group: 'Resume Fields', type: 'text', label: 'Education', placeholder: '{{education}}', defaultProps: { content: '{{education}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 100 } },
//   { group: 'Resume Fields', type: 'text', label: 'Projects', placeholder: '{{projects}}', defaultProps: { content: '{{projects}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 150 } },
//   { group: 'Resume Fields', type: 'text', label: 'Certifications', placeholder: '{{certifications}}', defaultProps: { content: '{{certifications}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 300, height: 80 } },
//   { group: 'Resume Fields', type: 'text', label: 'Languages', placeholder: '{{languages}}', defaultProps: { content: '{{languages}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 200, height: 60 } },
  
//   { group: 'Text Elements', type: 'text', label: 'Heading 1', placeholder: null, defaultProps: { content: 'Heading 1', fontSize: 32, fontWeight: '700', fontFamily: 'Georgia', fontColor: '#000000', width: 300, height: 50 } },
//   { group: 'Text Elements', type: 'text', label: 'Heading 2', placeholder: null, defaultProps: { content: 'Heading 2', fontSize: 24, fontWeight: '600', fontFamily: 'Georgia', fontColor: '#000000', width: 280, height: 42 } },
//   { group: 'Text Elements', type: 'text', label: 'Heading 3', placeholder: null, defaultProps: { content: 'Heading 3', fontSize: 20, fontWeight: '600', fontFamily: 'Arial', fontColor: '#000000', width: 260, height: 36 } },
//   { group: 'Text Elements', type: 'text', label: 'Subheading', placeholder: null, defaultProps: { content: 'Subheading', fontSize: 16, fontWeight: '500', fontFamily: 'Arial', fontColor: '#000000', width: 250, height: 32 } },
//   { group: 'Text Elements', type: 'text', label: 'Body Text', placeholder: null, defaultProps: { content: 'Lorem ipsum dolor sit amet...', fontSize: 14, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 350, height: 100 } },
//   { group: 'Text Elements', type: 'text', label: 'Small Text', placeholder: null, defaultProps: { content: 'Small caption text', fontSize: 11, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 200, height: 28 } },
  
//   { group: 'Shapes', type: 'shape', label: 'Rectangle', placeholder: null, defaultProps: { fillColor: '#3b82f6', width: 150, height: 100, borderRadius: 0 } },
//   { group: 'Shapes', type: 'shape', label: 'Rounded Rect', placeholder: null, defaultProps: { fillColor: '#10b981', width: 150, height: 100, borderRadius: 12 } },
//   { group: 'Shapes', type: 'shape', label: 'Circle', placeholder: null, defaultProps: { fillColor: '#ef4444', width: 100, height: 100, borderRadius: 50 } },
//   { group: 'Shapes', type: 'shape', label: 'Square', placeholder: null, defaultProps: { fillColor: '#f59e0b', width: 100, height: 100, borderRadius: 0 } },
  
//   { group: 'Lines & Borders', type: 'line', label: 'Horizontal Line', placeholder: null, defaultProps: { strokeColor: '#cbd5e1', strokeWidth: 2, width: 300, height: 2 } },
//   { group: 'Lines & Borders', type: 'line', label: 'Vertical Line', placeholder: null, defaultProps: { strokeColor: '#cbd5e1', strokeWidth: 2, width: 2, height: 150 } },
//   { group: 'Lines & Borders', type: 'line', label: 'Dashed Line', placeholder: null, defaultProps: { strokeColor: '#64748b', strokeWidth: 2, width: 300, height: 2, borderStyle: 'dashed' } },
  
//   { group: 'Media', type: 'image', label: 'Image', placeholder: null, defaultProps: { width: 150, height: 150, objectFit: 'contain' } },
//   { group: 'Media', type: 'image', label: 'Profile Photo', placeholder: null, defaultProps: { width: 120, height: 120, borderRadius: 60, objectFit: 'cover' } },
// ];

// // ─── Preview Modal ────────────────────────────────────────────────────────────
// function PreviewModal({ pages, canvasSize, background, templateName, onClose }) {
//   const renderEl = (el) => {
//     if (el.visible === false) return null;
//     const base = {
//       position: 'absolute',
//       left: el.x,
//       top: el.y,
//       width: el.width,
//       height: el.height,
//       transform: `rotate(${el.rotation || 0}deg)`,
//       opacity: el.opacity ?? 1,
//       zIndex: el.zIndex || 0,
//       boxSizing: 'border-box',
//     };

//     if (el.type === 'text') {
//       const text = resolveDisplayText(el);
//       if (!text) return null;

//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             fontFamily: el.fontFamily || 'Arial, sans-serif',
//             fontSize: `${el.fontSize || 16}px`,
//             fontWeight: el.fontWeight || '400',
//             color: el.fontColor || '#000000',
//             textAlign: el.textAlign || 'left',
//             lineHeight: el.lineHeight || 1.5,
//             letterSpacing: `${el.letterSpacing || 0}px`,
//             backgroundColor: 'transparent',
//             border: 'none',
//             borderRadius: el.borderRadius || 0,
//             padding: `${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px`,
//             whiteSpace: 'pre-wrap',
//             wordBreak: 'break-word',
//             overflow: 'hidden',
//           }}
//         >
//           {text}
//         </div>
//       );
//     }

//     if (el.type === 'shape') {
//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             backgroundColor: el.fillColor || '#3b82f6',
//             borderRadius: el.borderRadius || 0,
//             border: el.strokeWidth
//               ? `${el.strokeWidth}px ${el.borderStyle || 'solid'} ${el.strokeColor || '#000'}`
//               : 'none',
//             boxShadow: el.shadowX || el.shadowY
//               ? `${el.shadowX || 0}px ${el.shadowY || 0}px ${el.shadowBlur || 0}px ${el.shadowColor || 'rgba(0,0,0,0.2)'}`
//               : 'none',
//           }}
//         />
//       );
//     }

//     if (el.type === 'line') {
//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             backgroundColor: el.strokeColor || '#cbd5e1',
//             borderRadius: el.borderRadius || 0,
//           }}
//         />
//       );
//     }

//     if (el.type === 'image' && el.imageSrc) {
//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             overflow: 'hidden',
//             borderRadius: el.borderRadius || 0,
//             backgroundColor: el.backgroundColor || 'transparent',
//           }}
//         >
//           <img
//             src={el.imageSrc}
//             alt=""
//             style={{
//               width: '100%',
//               height: '100%',
//               objectFit: el.objectFit || 'contain',
//             }}
//           />
//         </div>
//       );
//     }

//     return null;
//   };

//   return (
//     <div style={previewStyles.overlay} onClick={onClose}>
//       <div style={previewStyles.modal} onClick={(e) => e.stopPropagation()}>
//         <div style={previewStyles.header}>
//           <span style={{ fontSize: 20 }}>👁</span>
//           <div style={{ flex: 1, marginLeft: 12 }}>
//             <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15 }}>
//               {templateName} — Preview
//             </div>
//             <div style={{ color: '#64748b', fontSize: 11 }}>Template layout preview</div>
//           </div>
//           <button onClick={onClose} style={previewStyles.closeBtn}>
//             Close
//           </button>
//         </div>
//         <div style={previewStyles.scrollArea}>
//           {pages.map((pageElements, pi) => (
//             <div
//               key={pi}
//               style={{
//                 width: canvasSize.width,
//                 minHeight: canvasSize.height,
//                 backgroundColor: background.image ? 'transparent' : (background.color || '#ffffff'),
//                 backgroundImage: background.image ? `url(${background.image})` : 'none',
//                 backgroundSize: 'cover',
//                 backgroundPosition: 'center',
//                 position: 'relative',
//                 margin: '0 auto 32px',
//                 boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
//                 overflow: 'hidden',
//               }}
//             >
//               {[...pageElements]
//                 .filter((el) => el.visible !== false)
//                 .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                 .map((el) => renderEl(el))}
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// const previewStyles = {
//   overlay: {
//     position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
//     zIndex: 99999, display: 'flex', alignItems: 'center',
//     justifyContent: 'center', padding: 24,
//   },
//   modal: {
//     background: '#0f172a', borderRadius: 16, border: '1px solid #1e3a5f',
//     width: '90vw', maxWidth: 900, maxHeight: '92vh',
//     display: 'flex', flexDirection: 'column', overflow: 'hidden',
//   },
//   header: {
//     display: 'flex', alignItems: 'center', padding: '14px 20px',
//     borderBottom: '1px solid #1e293b', flexShrink: 0,
//   },
//   scrollArea: { flex: 1, overflowY: 'auto', background: '#e2e8f0', padding: '40px 24px' },
//   closeBtn: {
//     padding: '6px 14px', background: '#334155', color: '#f1f5f9',
//     border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12,
//   },
// };

// // ─── Save Success Modal ───────────────────────────────────────────────────────
// function SaveSuccessModal({ templateName, onClose, onGoGallery, onPreview }) {
//   return (
//     <div style={{
//       position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
//       zIndex: 99998, display: 'flex', alignItems: 'center', justifyContent: 'center',
//     }}>
//       <div style={{
//         background: '#1e293b', borderRadius: 20, padding: 40, maxWidth: 440,
//         width: '90%', border: '1px solid #334155', textAlign: 'center',
//       }}>
//         <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
//         <h2 style={{ color: '#f1f5f9', margin: '0 0 8px', fontSize: 22 }}>Template Saved!</h2>
//         <p style={{ color: '#94a3b8', marginBottom: 28, fontSize: 14 }}>
//           <strong style={{ color: '#38bdf8' }}>{templateName}</strong> has been saved.
//         </p>
//         <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
//           <button onClick={onPreview} style={{ padding: '12px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
//             Preview
//           </button>
//           <button onClick={onGoGallery} style={{ padding: '12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
//             Go to Gallery
//           </button>
//           <button onClick={onClose} style={{ padding: '10px', background: 'transparent', color: '#64748b', border: '1px solid #334155', borderRadius: 10, cursor: 'pointer', fontSize: 13 }}>
//             Continue Editing
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Custom Font Upload Component ────────────────────────────────────────────
// function CustomFontUpload({ onFontAdded }) {
//   const [customFonts, setCustomFonts] = useState([]);

//   const handleFontUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     if (!file.name.match(/\.(ttf|otf|woff|woff2)$/i)) {
//       toast.error('Please upload a valid font file (TTF, OTF, WOFF, WOFF2)');
//       return;
//     }

//     const reader = new FileReader();
//     reader.onload = (event) => {
//       const fontName = file.name.replace(/\.[^/.]+$/, '');
//       const fontData = {
//         name: fontName,
//         src: event.target.result,
//         format: file.name.split('.').pop(),
//       };
//       setCustomFonts([...customFonts, fontData]);
//       onFontAdded(fontName);
//       toast.success(`Font "${fontName}" added!`);
//     };
//     reader.readAsDataURL(file);
//   };

//   return (
//     <div style={styles.customFontSection}>
//       <label style={styles.customFontLabel}>
//         📁 Upload Custom Font
//         <input
//           type="file"
//           accept=".ttf,.otf,.woff,.woff2"
//           hidden
//           onChange={handleFontUpload}
//         />
//       </label>
//       {customFonts.length > 0 && (
//         <div style={styles.customFontList}>
//           <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Custom Fonts:</div>
//           {customFonts.map((font, i) => (
//             <span key={i} style={styles.customFontBadge}>{font.name}</span>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── Draggable Sidebar Item ───────────────────────────────────────────────────
// function DraggableItem({ item, isOnCanvas, onMouseEnter, onMouseLeave }) {
//   const [{ isDragging }, drag] = useDrag(() => ({
//     type: 'SIDEBAR_ELEMENT',
//     item: { type: item.type, defaultProps: item.defaultProps, label: item.label },
//     collect: (m) => ({ isDragging: !!m.isDragging() }),
//   }), [item]);

//   return (
//     <div
//       ref={drag}
//       onMouseEnter={onMouseEnter}
//       onMouseLeave={onMouseLeave}
//       style={{
//         padding: '8px 12px', borderRadius: 8, display: 'flex',
//         alignItems: 'center', gap: 10, fontSize: 13, userSelect: 'none',
//         cursor: isDragging ? 'grabbing' : 'grab', opacity: isDragging ? 0.5 : 1,
//         background: isOnCanvas ? '#f0f9ff' : '#f8fafc',
//         border: isOnCanvas ? '1px solid #38bdf8' : '1px solid #e2e8f0',
//         marginBottom: 6,
//       }}
//     >
//       <span>{item.label}</span>
//       {isOnCanvas && (
//         <span style={{ marginLeft: 'auto', background: '#38bdf8', color: '#fff', borderRadius: 10, fontSize: 9, padding: '2px 6px' }}>
//           on canvas
//         </span>
//       )}
//     </div>
//   );
// }

// // ─── Canvas Drop Zone ─────────────────────────────────────────────────────────
// function CanvasDropZone({ children, onDrop, onCanvasClick, onWheel, canvasRectRef, style }) {
//   const dropRef = useRef(null);
//   const [, drop] = useDrop(() => ({
//     accept: 'SIDEBAR_ELEMENT',
//     drop: (item, monitor) => {
//       const offset = monitor.getClientOffset();
//       if (!offset || !dropRef.current) return;
//       const rect = dropRef.current.getBoundingClientRect();
//       if (canvasRectRef) canvasRectRef.current = rect;
//       onDrop(item, offset.x - rect.left, offset.y - rect.top);
//     },
//   }), [onDrop]);

//   const setRef = useCallback((el) => {
//     dropRef.current = el;
//     drop(el);
//     if (canvasRectRef) canvasRectRef.current = el ? el.getBoundingClientRect() : null;
//   }, [drop]);

//   return (
//     <div ref={setRef} style={style} onMouseDown={onCanvasClick} onWheel={onWheel}>
//       {children}
//     </div>
//   );
// }

// // ─── Resize Handles ───────────────────────────────────────────────────────────
// function ResizeHandles({ onResizeStart }) {
//   const handles = [
//     { p: 'nw', s: { top: -4, left: -4, cursor: 'nw-resize' } },
//     { p: 'n', s: { top: -4, left: '50%', transform: 'translateX(-50%)', cursor: 'n-resize' } },
//     { p: 'ne', s: { top: -4, right: -4, cursor: 'ne-resize' } },
//     { p: 'e', s: { top: '50%', right: -4, transform: 'translateY(-50%)', cursor: 'e-resize' } },
//     { p: 'se', s: { bottom: -4, right: -4, cursor: 'se-resize' } },
//     { p: 's', s: { bottom: -4, left: '50%', transform: 'translateX(-50%)', cursor: 's-resize' } },
//     { p: 'sw', s: { bottom: -4, left: -4, cursor: 'sw-resize' } },
//     { p: 'w', s: { top: '50%', left: -4, transform: 'translateY(-50%)', cursor: 'w-resize' } },
//   ];
//   return handles.map((h, i) => (
//     <div
//       key={i}
//       style={{
//         position: 'absolute', width: 8, height: 8,
//         background: '#3b82f6', border: '1.5px solid white',
//         borderRadius: 2, zIndex: 10000, ...h.s,
//       }}
//       onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); onResizeStart(e, h.p); }}
//     />
//   ));
// }

// // ─── Canvas Element ───────────────────────────────────────────────────────────
// function CanvasElement({
//   element, isSelected, isHighlighted, zoom, onSelect, onDragStart,
//   onResizeStart, onDoubleClick, editingId, editContent, setEditContent, onEditBlur,
// }) {
//   const isPlaceholder = element.isPlaceholder && isPlaceholderTag(element.content);
//   const displayText = resolveDisplayText(element);

//   const baseStyle = {
//     position: 'absolute',
//     left: element.x * zoom,
//     top: element.y * zoom,
//     width: element.width * zoom,
//     height: element.height * zoom,
//     transform: `rotate(${element.rotation || 0}deg)`,
//     zIndex: (element.zIndex || 0) + (isSelected ? 1000 : 0),
//     opacity: element.opacity ?? 1,
//     cursor: 'move',
//     boxSizing: 'border-box',
//     boxShadow: element.shadowX || element.shadowY
//       ? `${element.shadowX || 0}px ${element.shadowY || 0}px ${element.shadowBlur || 0}px ${element.shadowColor || 'rgba(0,0,0,0.2)'}`
//       : 'none',
//   };

//   if (element.type === 'text') {
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           fontFamily: element.fontFamily || 'Arial',
//           fontSize: `${(element.fontSize || 16) * zoom}px`,
//           fontWeight: element.fontWeight || '400',
//           color: element.fontColor || '#000000',
//           textAlign: element.textAlign || 'left',
//           lineHeight: element.lineHeight || 1.4,
//           letterSpacing: `${(element.letterSpacing || 0) * zoom}px`,
//           backgroundColor: isPlaceholder ? 'rgba(56, 189, 248, 0.08)' : (element.backgroundColor || 'transparent'),
//           padding: `${(element.paddingTop || 0) * zoom}px ${(element.paddingRight || 0) * zoom}px ${(element.paddingBottom || 0) * zoom}px ${(element.paddingLeft || 0) * zoom}px`,
//           border: isPlaceholder
//             ? `1px dashed #38bdf8`
//             : element.borderWidth
//               ? `${element.borderWidth * zoom}px ${element.borderStyle || 'solid'} ${element.borderColor || '#ccc'}`
//               : 'none',
//           borderRadius: (element.borderRadius || 0) * zoom,
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//           whiteSpace: 'pre-wrap',
//           wordBreak: 'break-word',
//           overflow: 'hidden',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: element.textAlign === 'center' ? 'center' : element.textAlign === 'right' ? 'flex-end' : 'flex-start',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//         onDoubleClick={() => onDoubleClick(element.id, element.content)}
//       >
//         {editingId === element.id ? (
//           <textarea
//             value={editContent}
//             onChange={(e) => setEditContent(e.target.value)}
//             onBlur={onEditBlur}
//             onKeyDown={(e) => { if (e.key === 'Escape') onEditBlur(); }}
//             autoFocus
//             style={{
//               width: '100%',
//               height: '100%',
//               border: 'none',
//               background: 'transparent',
//               resize: 'none',
//               font: 'inherit',
//               outline: 'none',
//               overflow: 'hidden',
//               scrollbarWidth: 'none',
//               msOverflowStyle: 'none',
//             }}
//             className="no-scrollbar"
//           />
//         ) : (
//           <div style={{ 
//             width: '100%', 
//             height: '100%', 
//             overflow: 'hidden',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: element.textAlign === 'center' ? 'center' : element.textAlign === 'right' ? 'flex-end' : 'flex-start',
//           }}>
//             {displayText}
//           </div>
//         )}
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'shape') {
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           backgroundColor: element.fillColor || '#3b82f6',
//           border: element.strokeWidth
//             ? `${element.strokeWidth * zoom}px ${element.borderStyle || 'solid'} ${element.strokeColor || '#000'}`
//             : 'none',
//           borderRadius: (element.borderRadius || 0) * zoom,
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'line') {
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           backgroundColor: element.strokeColor || '#cbd5e1',
//           borderRadius: (element.borderRadius || 0) * zoom,
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'image') {
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           borderRadius: (element.borderRadius || 0) * zoom,
//           border: element.borderWidth
//             ? `${element.borderWidth * zoom}px ${element.borderStyle || 'solid'} ${element.borderColor || '#ccc'}`
//             : 'none',
//           overflow: 'hidden',
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           backgroundColor: element.backgroundColor || 'transparent',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {element.imageSrc ? (
//           <img
//             src={element.imageSrc}
//             alt=""
//             style={{
//               width: '100%',
//               height: '100%',
//               objectFit: element.objectFit || 'contain',
//               display: 'block',
//             }}
//           />
//         ) : (
//           <div style={{
//             width: '100%',
//             height: '100%',
//             backgroundColor: '#f1f5f9',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             fontSize: '24px',
//             color: '#94a3b8',
//           }}>
//             🖼️
//           </div>
//         )}
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   return null;
// }

// // ─── Page Thumbnail ───────────────────────────────────────────────────────────
// function PageThumbnail({ page, pageIndex, isActive, canvasSize, background, onClick }) {
//   const scale = 80 / canvasSize.width;
//   const thumbH = canvasSize.height * scale;
//   return (
//     <div style={{ cursor: 'pointer', marginBottom: 8 }} onClick={onClick}>
//       <div style={{
//         width: 80, height: Math.min(thumbH, 120), position: 'relative',
//         overflow: 'hidden', borderRadius: 4,
//         border: isActive ? '2px solid #3b82f6' : '2px solid transparent',
//         background: background.color || '#ffffff',
//         boxShadow: isActive ? '0 0 0 1px #3b82f6' : '0 2px 8px rgba(0,0,0,0.3)',
//       }}>
//         {page.slice(0, 20).map((el) => (
//           <div key={el.id} style={{
//             position: 'absolute',
//             left: el.x * scale, top: el.y * scale,
//             width: el.width * scale, height: el.height * scale,
//             backgroundColor: el.type === 'text' ? (el.fontColor || '#94a3b8') : el.type === 'shape' ? (el.fillColor || '#3b82f6') : (el.strokeColor || '#cbd5e1'),
//             opacity: 0.5, borderRadius: (el.borderRadius || 0) * scale,
//           }} />
//         ))}
//       </div>
//       <div style={{ textAlign: 'center', marginTop: 4, fontSize: 9, color: isActive ? '#38bdf8' : '#94a3b8' }}>
//         Page {pageIndex + 1}
//       </div>
//     </div>
//   );
// }

// // ─── Main Template Builder ────────────────────────────────────────────────────
// function TemplateBuilder() {
//   const navigate = useNavigate();
//   const searchParams = new URLSearchParams(window.location.search);
//   const mode = searchParams.get('mode');
//   const templateId = searchParams.get('templateId');

//   const [pages, setPages] = useState([[]]);
//   const [activePage, setActivePage] = useState(0);
//   const [canvasSize, setCanvasSize] = useState({ width: 794, height: 1123 });
//   const [background, setBackground] = useState({ color: '#ffffff', image: null });
//   const [zoom, setZoom] = useState(0.72);
//   const [pan, setPan] = useState({ x: 0, y: 0 });
//   const [showGrid, setShowGrid] = useState(false);
//   const [snapEnabled, setSnapEnabled] = useState(true);
//   const [gridSize, setGridSize] = useState(10);
//   const [selectedId, setSelectedId] = useState(null);
//   const [editingId, setEditingId] = useState(null);
//   const [editContent, setEditContent] = useState('');
//   const [templateName, setTemplateName] = useState('My Template');
//   const [dragging, setDragging] = useState(null);
//   const [resizing, setResizing] = useState(null);
//   const [isPanning, setIsPanning] = useState(false);
//   const [panStart, setPanStart] = useState({ x: 0, y: 0 });
//   const [activeTab, setActiveTab] = useState('elements');
//   const [rightPanelTab, setRightPanelTab] = useState('properties');
//   const [hoveredPlaceholder, setHoveredPlaceholder] = useState(null);
//   const [showPreview, setShowPreview] = useState(false);
//   const [previewPages, setPreviewPages] = useState(null);
//   const [showSaveSuccess, setShowSaveSuccess] = useState(false);
//   const [history, setHistory] = useState([[[]]]);
//   const [historyIndex, setHistoryIndex] = useState(0);
//   const [customFontsList, setCustomFontsList] = useState([]);
  
//   // Canvas border states
//   const [canvasBorderWidth, setCanvasBorderWidth] = useState(0);
//   const [canvasBorderColor, setCanvasBorderColor] = useState('#cccccc');
//   const [canvasBorderStyle, setCanvasBorderStyle] = useState('solid');
//   const [canvasBorderRadius, setCanvasBorderRadius] = useState(0);

//   const pagesRef = useRef([[]]);
//   const activePageRef = useRef(0);
//   const zoomRef = useRef(zoom);
//   const snapRef = useRef(snapEnabled);
//   const gridSizeRef = useRef(gridSize);
//   const canvasRectRef = useRef(null);

//   useEffect(() => { pagesRef.current = pages; }, [pages]);
//   useEffect(() => { activePageRef.current = activePage; }, [activePage]);
//   useEffect(() => { zoomRef.current = zoom; }, [zoom]);
//   useEffect(() => { snapRef.current = snapEnabled; }, [snapEnabled]);
//   useEffect(() => { gridSizeRef.current = gridSize; }, [gridSize]);

//   const elements = pages[activePage] || [];

//   const pushHistory = useCallback((newPages) => {
//     setHistory((prev) => {
//       const trimmed = prev.slice(0, historyIndex + 1);
//       return [...trimmed, JSON.parse(JSON.stringify(newPages))];
//     });
//     setHistoryIndex((prev) => prev + 1);
//   }, [historyIndex]);

//   const undo = useCallback(() => {
//     setHistoryIndex((prev) => {
//       if (prev <= 0) return prev;
//       const nextIdx = prev - 1;
//       setHistory((hist) => {
//         const snapshot = hist[nextIdx] || [[]];
//         setPages(snapshot);
//         pagesRef.current = snapshot;
//         return hist;
//       });
//       return nextIdx;
//     });
//   }, []);

//   const redo = useCallback(() => {
//     setHistoryIndex((prev) => {
//       setHistory((hist) => {
//         if (prev >= hist.length - 1) return hist;
//         const snapshot = hist[prev + 1] || [[]];
//         setPages(snapshot);
//         pagesRef.current = snapshot;
//         return hist;
//       });
//       return prev + 1;
//     });
//   }, []);

//   // Load template
//   useEffect(() => {
//     if (mode === 'uploaded') {
//       const raw = sessionStorage.getItem('extractedTemplate');
//       if (!raw) { toast.error('No template data found'); return; }
//       let data;
//       try { data = JSON.parse(raw); } catch { toast.error('Corrupted template data'); return; }

//       const els = Array.isArray(data.elements) ? data.elements : [];
//       const fixedEls = els.map((el, i) => ({
//         ...el,
//         zIndex: el.zIndex !== undefined ? el.zIndex : i,
//         visible: el.visible !== false,
//         opacity: el.opacity ?? 1,
//         rotation: el.rotation || 0,
//         fontColor: el.fontColor || '#000000',
//       }));

//       const initialPages = [fixedEls];
//       setPages(initialPages);
//       pagesRef.current = initialPages;
//       setCanvasSize(data.canvasSize || { width: 794, height: 1123 });
//       setBackground(data.background || { color: '#ffffff', image: null });
//       setTemplateName(data.templateName || 'Uploaded Template');
//       setHistory([JSON.parse(JSON.stringify(initialPages))]);
//       setHistoryIndex(0);
//       toast.success(`Loaded ${els.length} elements`);
//     } else if (mode === 'new') {
//       setPages([[]]);
//       pagesRef.current = [[]];
//       setTemplateName('New Template');
//       setHistory([[[]]]);
//       setHistoryIndex(0);
//     } else if (templateId) {
//       const raw = localStorage.getItem('tb_templates');
//       if (raw) {
//         try {
//           const templates = JSON.parse(raw);
//           const tpl = templates.find((t) => t.id === templateId);
//           if (tpl) {
//             const loadedPages = tpl.pages?.length > 0 ? tpl.pages : [tpl.elements || []];
//             setPages(loadedPages);
//             pagesRef.current = loadedPages;
//             setCanvasSize(tpl.canvasSize || { width: 794, height: 1123 });
//             setBackground(tpl.background || { color: '#ffffff', image: null });
//             setTemplateName(tpl.name);
//             setHistory([JSON.parse(JSON.stringify(loadedPages))]);
//             setHistoryIndex(0);
//           }
//         } catch (e) { console.error('Failed to load template:', e); }
//       }
//     }
//   }, [mode, templateId]);

//   const addPage = useCallback(() => {
//     const newPages = [...pagesRef.current, []];
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setActivePage(newPages.length - 1);
//     activePageRef.current = newPages.length - 1;
//     pushHistory(newPages);
//     toast.success(`Page ${newPages.length} added`);
//   }, [pushHistory]);

//   const deletePage = useCallback((idx) => {
//     if (pagesRef.current.length <= 1) { toast.error('Cannot delete the only page'); return; }
//     const newPages = pagesRef.current.filter((_, i) => i !== idx);
//     setPages(newPages);
//     pagesRef.current = newPages;
//     const nextPage = Math.min(activePageRef.current, newPages.length - 1);
//     setActivePage(nextPage);
//     activePageRef.current = nextPage;
//     pushHistory(newPages);
//     toast.success('Page deleted');
//   }, [pushHistory]);

//   const duplicatePage = useCallback((idx) => {
//     const newPages = [...pagesRef.current];
//     const clone = JSON.parse(JSON.stringify(newPages[idx])).map((el) => ({
//       ...el,
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
//     }));
//     newPages.splice(idx + 1, 0, clone);
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setActivePage(idx + 1);
//     activePageRef.current = idx + 1;
//     pushHistory(newPages);
//     toast.success('Page duplicated');
//   }, [pushHistory]);

//   const addElementFromDrop = useCallback((type, defaultProps, pixelX, pixelY) => {
//     const z = zoomRef.current;
//     const gs = gridSizeRef.current;
//     const snap = (v) => (snapRef.current ? Math.round(v / gs) * gs : v);
//     const canvasX = snap(pixelX / z - (defaultProps.width || 100) / 2);
//     const canvasY = snap(pixelY / z - (defaultProps.height || 50) / 2);
//     const currentPage = pagesRef.current[activePageRef.current] || [];
//     const maxZ = currentPage.reduce((m, el) => Math.max(m, el.zIndex || 0), 0);

//     const newEl = {
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
//       type, x: Math.max(0, canvasX), y: Math.max(0, canvasY),
//       width: defaultProps.width || 100, height: defaultProps.height || 50,
//       zIndex: type === 'text' ? maxZ + 100 : maxZ + 1,
//       rotation: 0, opacity: 1, visible: true, locked: false,
//       fontColor: '#000000',
//       ...defaultProps,
//     };

//     const newPages = pagesRef.current.map((pg, i) =>
//       i === activePageRef.current ? [...pg, newEl] : pg
//     );
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setSelectedId(newEl.id);
//     pushHistory(newPages);
//   }, [pushHistory]);

//   const handleCanvasDrop = useCallback((item, pixelX, pixelY) => {
//     addElementFromDrop(item.type, item.defaultProps, pixelX, pixelY);
//     toast.success(`Added ${item.label}`);
//   }, [addElementFromDrop]);

//   const updateElement = useCallback((id, updates) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.map((el) => (el.id === id ? { ...el, ...updates } : el)) : pg
//       );
//       pagesRef.current = next;
//       return next;
//     });
//   }, []);

//   const updateElementAndSave = useCallback((id, updates) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.map((el) => (el.id === id ? { ...el, ...updates } : el)) : pg
//       );
//       pagesRef.current = next;
//       pushHistory(next);
//       return next;
//     });
//   }, [pushHistory]);

//   const deleteElement = useCallback((id) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.filter((el) => el.id !== id) : pg
//       );
//       pagesRef.current = next;
//       pushHistory(next);
//       return next;
//     });
//     setSelectedId((s) => (s === id ? null : s));
//   }, [pushHistory]);

//   const duplicateElement = useCallback((element) => {
//     const currentPage = pagesRef.current[activePageRef.current] || [];
//     const maxZ = currentPage.reduce((m, el) => Math.max(m, el.zIndex || 0), 0);
//     const newEl = {
//       ...element,
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
//       x: element.x + 20, y: element.y + 20, zIndex: maxZ + 1,
//     };
//     const newPages = pagesRef.current.map((pg, i) =>
//       i === activePageRef.current ? [...pg, newEl] : pg
//     );
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setSelectedId(newEl.id);
//     pushHistory(newPages);
//   }, [pushHistory]);

//   const bringToFront = useCallback((id) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const maxZ = Math.max(...pg.map((el) => el.zIndex || 0), 0);
//     updateElementAndSave(id, { zIndex: maxZ + 1 });
//   }, [updateElementAndSave]);

//   const sendToBack = useCallback((id) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const minZ = Math.min(...pg.map((el) => el.zIndex || 0), 0);
//     updateElementAndSave(id, { zIndex: minZ - 1 });
//   }, [updateElementAndSave]);

//   const alignElement = useCallback((id, alignType) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const el = pg.find((e) => e.id === id);
//     if (!el) return;
//     const { width: cw, height: ch } = canvasSize;
//     const m = {
//       left: { x: 0 }, right: { x: cw - el.width },
//       centerH: { x: (cw - el.width) / 2 }, top: { y: 0 },
//       bottom: { y: ch - el.height }, centerV: { y: (ch - el.height) / 2 },
//     };
//     if (m[alignType]) updateElementAndSave(id, m[alignType]);
//   }, [canvasSize, updateElementAndSave]);

//   const saveTemplate = useCallback(() => {
//     const allEls = pagesRef.current.flat();
//     if (allEls.length === 0) { toast.error('Add some elements first'); return; }
//     const templates = JSON.parse(localStorage.getItem('tb_templates') || '[]');
//     const newTemplate = {
//       id: templateId || Date.now().toString(),
//       name: templateName,
//       pages: pagesRef.current,
//       elements: allEls,
//       canvasSize,
//       background,
//       placeholders: [...new Set(
//         allEls
//           .filter((el) => el.isPlaceholder && isPlaceholderTag(el.content))
//           .map((el) => el.content)
//       )],
//       pageCount: pagesRef.current.length,
//       createdAt: new Date().toISOString(),
//     };
//     const idx = templates.findIndex((t) => t.id === templateId);
//     if (idx >= 0) {
//       templates[idx] = { ...templates[idx], ...newTemplate, id: templates[idx].id };
//     } else {
//       templates.push(newTemplate);
//     }
//     localStorage.setItem('tb_templates', JSON.stringify(templates));
//     setShowSaveSuccess(true);
//     toast.success('Template saved!');
//   }, [templateName, canvasSize, background, templateId]);

//   const exportHTML = useCallback(() => {
//     const pagesHTML = pagesRef.current.map((pg) => {
//       const elHTML = pg.map((el) => {
//         if (el.type === 'text') {
//           const txt = resolveDisplayText(el);
//           return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;font-family:${el.fontFamily};font-size:${el.fontSize}px;font-weight:${el.fontWeight};color:${el.fontColor || '#000000'};text-align:${el.textAlign};white-space:pre-wrap;word-break:break-word;">${txt}</div>`;
//         }
//         if (el.type === 'shape') return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background:${el.fillColor};border-radius:${el.borderRadius || 0}px;"></div>`;
//         if (el.type === 'line') return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background:${el.strokeColor || '#cbd5e1'};"></div>`;
//         if (el.type === 'image' && el.imageSrc) return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background-size:cover;background-image:url(${el.imageSrc});border-radius:${el.borderRadius || 0}px;"></div>`;
//         return '';
//       }).join('');
//       return `<div style="width:${canvasSize.width}px;height:${canvasSize.height}px;background-color:${background.color};position:relative;margin:40px auto;box-shadow:0 20px 40px rgba(0,0,0,0.2);border:${canvasBorderWidth > 0 ? `${canvasBorderWidth}px ${canvasBorderStyle} ${canvasBorderColor}` : 'none'};border-radius:${canvasBorderRadius}px;">${elHTML}</div>`;
//     }).join('');
//     const html = `<!DOCTYPE html><html><head><title>${templateName}</title><style>@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');</style></head><body style="margin:0;background:#e2e8f0">${pagesHTML}</body></html>`;
//     const blob = new Blob([html], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${templateName}.html`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success('Exported as HTML');
//   }, [templateName, canvasSize, background, canvasBorderWidth, canvasBorderStyle, canvasBorderColor, canvasBorderRadius]);

//  const handlePreview = useCallback(async () => {
//   const toastId = toast.loading('Generating preview with AI...');
//   try {
//     const allElements = pagesRef.current.flat();
    
//     const response = await fetch(`${API_URL}/api/preview-dummy`, {
//       method: 'POST',
//       headers: { 'Content-Type': 'application/json' },
//       body: JSON.stringify({
//         elements: allElements,
//         templateName: templateName,
//         canvasWidth: canvasSize.width,
//       }),
//     });

//     if (!response.ok) throw new Error(`HTTP ${response.status}`);
//     const data = await response.json();

//     if (data.success && Array.isArray(data.elements)) {
//       // Rebuild pages structure from filled elements
//       const filledFlat = data.elements;
//       let offset = 0;
//       const filledPages = pagesRef.current.map((pg) => {
//         const slice = filledFlat.slice(offset, offset + pg.length);
//         offset += pg.length;
//         return slice;
//       });
//       setPreviewPages(filledPages);
//       toast.dismiss(toastId);
//       toast.success(data.used_ai ? 'Preview generated with AI!' : 'Preview ready');
//     } else {
//       throw new Error('Invalid response from server');
//     }
//   } catch (e) {
//     toast.dismiss(toastId);
//     toast.error(`Preview failed: ${e.message}`);
//     setPreviewPages(null);
//   }
//   setShowPreview(true);
// }, [templateName, canvasSize.width]);

//   const onDragStart = useCallback((e, element) => {
//     if (element.locked) return;
//     setDragging({
//       id: element.id,
//       startX: e.clientX, startY: e.clientY,
//       originalX: element.x, originalY: element.y,
//     });
//   }, []);

//   const onResizeStart = useCallback((e, element, direction) => {
//     setResizing({
//       id: element.id,
//       startX: e.clientX, startY: e.clientY,
//       originalWidth: element.width, originalHeight: element.height,
//       originalX: element.x, originalY: element.y,
//       direction,
//     });
//   }, []);

//   const onWheel = useCallback((e) => {
//     if (e.ctrlKey || e.metaKey) {
//       e.preventDefault();
//       setZoom((z) => Math.max(0.3, Math.min(3, z + (e.deltaY > 0 ? -0.05 : 0.05))));
//     } else if (e.shiftKey) {
//       e.preventDefault();
//       setPan((p) => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
//     }
//   }, []);

//   useEffect(() => {
//     const snap = (v, gs) => (snapRef.current ? Math.round(v / gs) * gs : v);
//     const handleMouseMove = (e) => {
//       const gs = gridSizeRef.current;
//       const z = zoomRef.current;
//       if (dragging) {
//         updateElement(dragging.id, {
//           x: snap(dragging.originalX + (e.clientX - dragging.startX) / z, gs),
//           y: snap(dragging.originalY + (e.clientY - dragging.startY) / z, gs),
//         });
//       }
//       if (resizing) {
//         const dx = (e.clientX - resizing.startX) / z;
//         const dy = (e.clientY - resizing.startY) / z;
//         let nw = resizing.originalWidth, nh = resizing.originalHeight;
//         let nx = resizing.originalX, ny = resizing.originalY;
//         if (resizing.direction.includes('e')) nw = Math.max(20, resizing.originalWidth + dx);
//         if (resizing.direction.includes('w')) { nw = Math.max(20, resizing.originalWidth - dx); nx = resizing.originalX + (resizing.originalWidth - nw); }
//         if (resizing.direction.includes('s')) nh = Math.max(20, resizing.originalHeight + dy);
//         if (resizing.direction.includes('n')) { nh = Math.max(20, resizing.originalHeight - dy); ny = resizing.originalY + (resizing.originalHeight - nh); }
//         updateElement(resizing.id, { width: snap(nw, gs), height: snap(nh, gs), x: snap(nx, gs), y: snap(ny, gs) });
//       }
//       if (isPanning) {
//         setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
//       }
//     };
//     const handleMouseUp = () => {
//       if (dragging || resizing) pushHistory(pagesRef.current);
//       setDragging(null);
//       setResizing(null);
//       setIsPanning(false);
//     };
//     window.addEventListener('mousemove', handleMouseMove);
//     window.addEventListener('mouseup', handleMouseUp);
//     return () => { window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseup', handleMouseUp); };
//   }, [dragging, resizing, isPanning, panStart, updateElement, pushHistory]);

//   useEffect(() => {
//     const onKey = (e) => {
//       if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
//       if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveTemplate(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 'd' && selectedId) {
//         e.preventDefault();
//         const el = (pagesRef.current[activePageRef.current] || []).find((e) => e.id === selectedId);
//         if (el) duplicateElement(el);
//       }
//       if (e.key === 'Delete' && selectedId) deleteElement(selectedId);
//       if (e.key === 'Escape') { setSelectedId(null); setEditingId(null); }
//     };
//     window.addEventListener('keydown', onKey);
//     return () => window.removeEventListener('keydown', onKey);
//   }, [undo, redo, saveTemplate, selectedId, duplicateElement, deleteElement]);

//   const selectedElement = elements.find((el) => el.id === selectedId);
//   const highlightedIds = hoveredPlaceholder
//     ? new Set(elements.filter((el) => el.content === hoveredPlaceholder).map((el) => el.id))
//     : new Set();
//   const allPlaceholders = new Set(
//     pages.flat()
//       .filter((el) => el.isPlaceholder && isPlaceholderTag(el.content))
//       .map((el) => el.content)
//   );
//   const gridPattern = showGrid
//     ? `url("data:image/svg+xml,%3Csvg width='${gridSize * zoom}' height='${gridSize * zoom}' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M ${gridSize * zoom} 0 L 0 0 0 ${gridSize * zoom}' fill='none' stroke='rgba(56,189,248,0.15)' stroke-width='0.5'/%3E%3C/svg%3E")`
//     : 'none';

//   const groups = [...new Set(SIDEBAR_ITEMS.map((i) => i.group))];

//   const handleFontAdded = useCallback((fontName) => {
//     setCustomFontsList(prev => [...prev, fontName]);
//   }, []);

//   const allFontFamilies = [...FONT_FAMILIES, ...customFontsList];

//   return (
//     <DndProvider backend={HTML5Backend}>
//       <div style={styles.app}>
//         <Toaster position="bottom-right" />

//         {showPreview && (
//           <PreviewModal
//             pages={previewPages || pages}
//             canvasSize={canvasSize}
//             background={background}
//             templateName={templateName}
//             onClose={() => { setShowPreview(false); setPreviewPages(null); }}
//           />
//         )}

//         {showSaveSuccess && (
//           <SaveSuccessModal
//             templateName={templateName}
//             onClose={() => setShowSaveSuccess(false)}
//             onGoGallery={() => { setShowSaveSuccess(false); navigate('/templates'); }}
//             onPreview={() => { setShowSaveSuccess(false); handlePreview(); }}
//           />
//         )}

//         {/* Top Toolbar */}
//         <div style={styles.topToolbar}>
//           <div style={styles.logoSection}>
//             <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
//             <input
//               value={templateName}
//               onChange={(e) => setTemplateName(e.target.value)}
//               style={styles.templateNameInput}
//             />
//           </div>
//           <div style={styles.toolsSection}>
//             <button style={styles.iconBtn} onClick={undo} title="Undo (Ctrl+Z)">↩</button>
//             <button style={styles.iconBtn} onClick={redo} title="Redo (Ctrl+Y)">↪</button>
//             <div style={styles.divider} />
//             <button style={styles.iconBtn} onClick={() => setZoom((z) => Math.max(0.3, z - 0.1))}>−</button>
//             <span style={styles.zoomValue}>{Math.round(zoom * 100)}%</span>
//             <button style={styles.iconBtn} onClick={() => setZoom((z) => Math.min(3, z + 0.1))}>+</button>
//             <button style={styles.iconBtn} onClick={() => { setZoom(0.72); setPan({ x: 0, y: 0 }); }}>⊡</button>
//             <div style={styles.divider} />
//             <button style={{ ...styles.iconBtn, background: showGrid ? '#3b82f6' : 'transparent', color: showGrid ? '#fff' : '#94a3b8' }} onClick={() => setShowGrid((v) => !v)} title="Toggle Grid">⊞</button>
//             <button style={{ ...styles.iconBtn, background: snapEnabled ? '#3b82f6' : 'transparent', color: snapEnabled ? '#fff' : '#94a3b8' }} onClick={() => setSnapEnabled((v) => !v)} title="Snap to Grid">⊹</button>
//             <div style={styles.divider} />
//             <button style={{ ...styles.iconBtn, fontSize: 12, width: 'auto', padding: '0 8px', color: '#94a3b8' }} onClick={addPage} title="Add Page">+ Page</button>
//             <span style={{ color: '#64748b', fontSize: 11, padding: '0 4px' }}>{activePage + 1}/{pages.length}</span>
//           </div>
//           <div style={styles.actionsSection}>
//             <button style={styles.actionBtn} onClick={handlePreview}>👁 Preview</button>
//             <button style={styles.actionBtn} onClick={exportHTML}>📄 HTML</button>
//             <button style={styles.actionBtn} onClick={() => window.print()}>🖨️ PDF</button>
//             <button style={{ ...styles.actionBtn, background: '#10b981', fontWeight: 700 }} onClick={saveTemplate}>💾 Save</button>
//           </div>
//         </div>

//         {/* Main Content */}
//         <div style={styles.mainContent}>
//           {/* Left Sidebar */}
//           <div style={styles.leftSidebar}>
//             <div style={styles.sidebarTabs}>
//               {['elements', 'layers', 'themes', 'fonts'].map((tab) => (
//                 <button
//                   key={tab}
//                   style={{ ...styles.sidebarTab, background: activeTab === tab ? '#fff' : 'transparent', color: activeTab === tab ? '#3b82f6' : '#64748b' }}
//                   onClick={() => setActiveTab(tab)}
//                 >
//                   {tab === 'fonts' ? 'Fonts' : tab.charAt(0).toUpperCase() + tab.slice(1)}
//                 </button>
//               ))}
//             </div>
//             <div style={styles.sidebarContent}>
//               {activeTab === 'elements' && (
//                 <div>
//                   {allPlaceholders.size > 0 && (
//                     <div style={styles.onCanvasBanner}>
//                       <span style={{ fontSize: 11, fontWeight: 600, color: '#0e7490' }}>
//                         🎯 {allPlaceholders.size} placeholder{allPlaceholders.size > 1 ? 's' : ''} on canvas
//                       </span>
//                       <span style={{ fontSize: 10, color: '#64748b' }}>Hover to highlight</span>
//                     </div>
//                   )}
//                   {groups.map((group) => (
//                     <div key={group}>
//                       <div style={styles.sectionTitle}>{group}</div>
//                       <div style={styles.draggableGrid}>
//                         {SIDEBAR_ITEMS.filter((i) => i.group === group).map((item) => (
//                           <DraggableItem
//                             key={item.label}
//                             item={item}
//                             isOnCanvas={item.placeholder ? allPlaceholders.has(item.placeholder) : false}
//                             onMouseEnter={() => item.placeholder && setHoveredPlaceholder(item.placeholder)}
//                             onMouseLeave={() => setHoveredPlaceholder(null)}
//                           />
//                         ))}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}

//               {activeTab === 'layers' && (
//                 <div>
//                   <div style={styles.layerControls}>
//                     <span>{elements.length} elements · Page {activePage + 1}</span>
//                     <button style={styles.clearBtn} onClick={() => {
//                       if (window.confirm('Clear this page?')) {
//                         const newPages = [...pagesRef.current];
//                         newPages[activePageRef.current] = [];
//                         setPages(newPages);
//                         pagesRef.current = newPages;
//                         setSelectedId(null);
//                         pushHistory(newPages);
//                       }
//                     }}>Clear Page</button>
//                   </div>
//                   {[...elements]
//                     .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))
//                     .map((el) => (
//                       <div
//                         key={el.id}
//                         style={{
//                           ...styles.layerItem,
//                           background: selectedId === el.id ? '#eff6ff' : highlightedIds.has(el.id) ? '#fef9c3' : 'transparent',
//                           border: selectedId === el.id ? '1px solid #3b82f6' : highlightedIds.has(el.id) ? '1px solid #f59e0b' : '1px solid transparent',
//                         }}
//                         onClick={() => setSelectedId(el.id)}
//                       >
//                         <span style={styles.layerIcon}>{el.type === 'text' ? 'T' : el.type === 'image' ? '🖼' : '◻'}</span>
//                         <span style={styles.layerName}>{resolveDisplayText(el).slice(0, 20) || el.type}</span>
//                         <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); updateElement(el.id, { visible: !el.visible }); }}>
//                           {el.visible !== false ? '👁' : '🙈'}
//                         </button>
//                         <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); duplicateElement(el); }}>⧉</button>
//                         <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); deleteElement(el.id); }}>🗑</button>
//                       </div>
//                     ))}
//                 </div>
//               )}

//               {activeTab === 'themes' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Canvas Background</div>
//                   <input type="color" value={background.color} onChange={(e) => setBackground({ ...background, color: e.target.value, image: null })} style={styles.colorPicker} />
//                   <label style={styles.uploadLabel}>
//                     🖼️ Background Image
//                     <input type="file" accept="image/*" hidden onChange={(e) => {
//                       const file = e.target.files[0];
//                       if (file) { const r = new FileReader(); r.onload = (ev) => setBackground({ color: '#ffffff', image: ev.target.result }); r.readAsDataURL(file); }
//                     }} />
//                   </label>
//                   <button style={styles.resetBtn} onClick={() => setBackground({ color: '#ffffff', image: null })}>Reset Background</button>
//                   <div style={styles.sectionTitle}>Theme Presets</div>
//                   {THEMES.map((theme, i) => (
//                     <button key={i} style={styles.themeBtn} onClick={() => setBackground({ color: theme.bg, image: null })}>
//                       <div style={{ display: 'flex', gap: 4 }}>
//                         <span style={{ width: 20, height: 20, background: theme.bg, borderRadius: 4, border: '1px solid #ddd' }} />
//                       </div>
//                       <span style={{ fontSize: 12, color: '#334155' }}>{theme.name}</span>
//                     </button>
//                   ))}
//                 </div>
//               )}

//               {activeTab === 'fonts' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Custom Fonts</div>
//                   <CustomFontUpload onFontAdded={handleFontAdded} />
//                   <div style={styles.sectionTitle}>Available Fonts</div>
//                   <div style={{ maxHeight: 400, overflowY: 'auto' }}>
//                     {allFontFamilies.map((font) => (
//                       <div key={font} style={styles.fontItem}>
//                         <span style={{ fontFamily: font }}>{font}</span>
//                         <button
//                           style={styles.fontApplyBtn}
//                           onClick={() => {
//                             if (selectedElement && selectedElement.type === 'text') {
//                               updateElementAndSave(selectedId, { fontFamily: font });
//                               toast.success(`Font changed to ${font}`);
//                             } else {
//                               toast.error('Select a text element first');
//                             }
//                           }}
//                         >
//                           Apply
//                         </button>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Page Panel */}
//           <div style={styles.pagePanel}>
//             <div style={{ padding: '8px 6px 4px', fontSize: 10, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Pages</div>
//             <div style={{ flex: 1, overflowY: 'auto', padding: '4px 6px' }}>
//               {pages.map((pg, i) => (
//                 <PageThumbnail
//                   key={i} page={pg} pageIndex={i} isActive={activePage === i}
//                   canvasSize={canvasSize} background={background}
//                   onClick={() => { setActivePage(i); activePageRef.current = i; setSelectedId(null); }}
//                 />
//               ))}
//             </div>
//             <button onClick={addPage} style={{ margin: '6px', padding: '7px 0', background: '#1e3a5f', border: '1px dashed #3b82f6', borderRadius: 6, color: '#38bdf8', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
//               + Add Page
//             </button>
//           </div>

//           {/* Canvas Area */}
//           <CanvasDropZone
//             onDrop={handleCanvasDrop}
//             onCanvasClick={(e) => {
//               if (e.button === 1 || e.altKey) {
//                 setIsPanning(true);
//                 setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
//                 e.preventDefault();
//               }
//             }}
//             onWheel={onWheel}
//             canvasRectRef={canvasRectRef}
//             style={styles.canvasArea}
//           >
//             <div
//               style={{
//                 transform: `translate(${pan.x}px,${pan.y}px)`,
//                 width: canvasSize.width * zoom,
//                 height: canvasSize.height * zoom,
//                 margin: '40px auto',
//                 backgroundColor: background.image ? 'transparent' : (background.color || '#ffffff'),
//                 backgroundImage: background.image ? `url(${background.image})` : gridPattern,
//                 backgroundSize: background.image ? 'cover' : 'auto',
//                 backgroundPosition: background.image ? 'center' : '0 0',
//                 backgroundRepeat: 'no-repeat',
//                 boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
//                 position: 'relative',
//                 flexShrink: 0,
//                 border: canvasBorderWidth > 0 
//                   ? `${canvasBorderWidth}px ${canvasBorderStyle} ${canvasBorderColor}`
//                   : 'none',
//                 borderRadius: `${canvasBorderRadius}px`,
//               }}
//               onMouseDown={(e) => { if (e.target === e.currentTarget) { setSelectedId(null); setEditingId(null); } }}
//             >
//               {elements
//                 .filter((el) => el.visible !== false)
//                 .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                 .map((el) => (
//                   <CanvasElement
//                     key={el.id}
//                     element={el}
//                     isSelected={selectedId === el.id}
//                     isHighlighted={highlightedIds.has(el.id)}
//                     zoom={zoom}
//                     onSelect={setSelectedId}
//                     onDragStart={onDragStart}
//                     onResizeStart={onResizeStart}
//                     onDoubleClick={(id, content) => { setEditingId(id); setEditContent(resolveDisplayText({ content })); }}
//                     editingId={editingId}
//                     editContent={editContent}
//                     setEditContent={setEditContent}
//                     onEditBlur={() => {
//                       if (editingId) { 
//                         const el = elements.find(e => e.id === editingId);
//                         if (el && !el.isPlaceholder) {
//                           updateElementAndSave(editingId, { content: editContent });
//                         }
//                         setEditingId(null);
//                       }
//                     }}
//                   />
//                 ))}
//             </div>
//             <div style={styles.canvasInfo}>
//               {canvasSize.width}×{canvasSize.height} · {Math.round(zoom * 100)}% · {elements.length} elements · Page {activePage + 1}/{pages.length}
//               {hoveredPlaceholder && (
//                 <span style={{ marginLeft: 8, color: '#f59e0b', fontWeight: 600 }}>● {getPlaceholderDisplay(hoveredPlaceholder)}</span>
//               )}
//             </div>
//           </CanvasDropZone>

//           {/* Right Sidebar - Properties */}
//           <div style={styles.rightSidebar}>
//             <div style={styles.sidebarTabs}>
//               {['properties', 'canvas'].map((tab) => (
//                 <button
//                   key={tab}
//                   style={{ ...styles.sidebarTab, background: rightPanelTab === tab ? '#fff' : 'transparent', color: rightPanelTab === tab ? '#3b82f6' : '#64748b' }}
//                   onClick={() => setRightPanelTab(tab)}
//                 >
//                   {tab.charAt(0).toUpperCase() + tab.slice(1)}
//                 </button>
//               ))}
//             </div>
//             <div style={styles.sidebarContent}>
//               {rightPanelTab === 'properties' && !selectedElement && (
//                 <div style={styles.noSelection}>
//                   <div style={{ fontSize: 48, marginBottom: 16 }}>⊡</div>
//                   <p>Select an element to edit its properties</p>
//                 </div>
//               )}

//               {rightPanelTab === 'properties' && selectedElement && (
//                 <div>
//                   <div style={styles.propertyHeader}>
//                     <span style={styles.propertyType}>
//                       {selectedElement.type}
//                       {selectedElement.isPlaceholder && isPlaceholderTag(selectedElement.content) && ' · placeholder'}
//                     </span>
//                     <div>
//                       <button style={styles.propertyIconBtn} onClick={() => duplicateElement(selectedElement)} title="Duplicate">⧉</button>
//                       <button style={styles.propertyIconBtn} onClick={() => deleteElement(selectedId)} title="Delete">🗑</button>
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Position & Size</div>
//                     <div style={styles.propGrid}>
//                       {[['X', 'x'], ['Y', 'y'], ['W', 'width'], ['H', 'height']].map(([label, key]) => (
//                         <React.Fragment key={key}>
//                           <label>{label}</label>
//                           <input type="number" value={Math.round(selectedElement[key] || 0)} onChange={(e) => updateElementAndSave(selectedId, { [key]: Number(e.target.value) })} style={styles.propertyInput} />
//                         </React.Fragment>
//                       ))}
//                     </div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Rotation: {selectedElement.rotation || 0}°</div>
//                       <input type="range" min="-180" max="180" value={selectedElement.rotation || 0} onChange={(e) => updateElement(selectedId, { rotation: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Opacity: {Math.round((selectedElement.opacity ?? 1) * 100)}%</div>
//                       <input type="range" min="0" max="100" value={(selectedElement.opacity ?? 1) * 100} onChange={(e) => updateElement(selectedId, { opacity: Number(e.target.value) / 100 })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Align</div>
//                     <div style={styles.alignGrid}>
//                       {[['left', 'Left'], ['centerH', 'Center H'], ['right', 'Right'], ['top', 'Top'], ['centerV', 'Center V'], ['bottom', 'Bottom']].map(([type, label]) => (
//                         <button key={type} style={styles.alignBtn} onClick={() => alignElement(selectedId, type)} title={label}>{label}</button>
//                       ))}
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Layer Order</div>
//                     <div style={styles.layerOrderGrid}>
//                       <button style={styles.layerOrderBtn} onClick={() => bringToFront(selectedId)}>Bring to Front</button>
//                       <button style={styles.layerOrderBtn} onClick={() => updateElementAndSave(selectedId, { zIndex: (selectedElement.zIndex || 0) + 1 })}>Move Forward</button>
//                       <button style={styles.layerOrderBtn} onClick={() => updateElementAndSave(selectedId, { zIndex: Math.max(0, (selectedElement.zIndex || 0) - 1) })}>Move Backward</button>
//                       <button style={styles.layerOrderBtn} onClick={() => sendToBack(selectedId)}>Send to Back</button>
//                     </div>
//                   </div>

//                   {selectedElement.type === 'text' && (
//                     <>
//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Typography</div>
//                         <div style={styles.propLabel}>Font Family</div>
//                         <select value={selectedElement.fontFamily || 'Arial'} onChange={(e) => updateElementAndSave(selectedId, { fontFamily: e.target.value })} style={styles.propertySelect}>
//                           {allFontFamilies.map((f) => <option key={f} value={f}>{f}</option>)}
//                         </select>
//                         <div style={styles.propGrid}>
//                           <label>Size</label>
//                           <input type="number" value={selectedElement.fontSize || 16} onChange={(e) => updateElementAndSave(selectedId, { fontSize: Number(e.target.value) })} style={styles.propertyInput} />
//                           <label>Weight</label>
//                           <select value={selectedElement.fontWeight || '400'} onChange={(e) => updateElementAndSave(selectedId, { fontWeight: e.target.value })} style={styles.propertySelect}>
//                             {FONT_WEIGHTS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
//                           </select>
//                         </div>
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.fontColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { fontColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Text Align</div>
//                         <div style={styles.alignGrid}>
//                           {TEXT_ALIGNS.map((a) => (
//                             <button key={a.value} style={{ ...styles.alignBtn, background: selectedElement.textAlign === a.value ? '#3b82f6' : '#f1f5f9', color: selectedElement.textAlign === a.value ? '#fff' : '#475569' }} onClick={() => updateElementAndSave(selectedId, { textAlign: a.value })}>
//                               {a.icon} {a.label}
//                             </button>
//                           ))}
//                         </div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Line Height: {selectedElement.lineHeight || 1.4}</div>
//                           <input type="range" min="0.8" max="2.5" step="0.1" value={selectedElement.lineHeight || 1.4} onChange={(e) => updateElement(selectedId, { lineHeight: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Letter Spacing: {selectedElement.letterSpacing || 0}px</div>
//                           <input type="range" min="-2" max="5" step="0.5" value={selectedElement.letterSpacing || 0} onChange={(e) => updateElement(selectedId, { letterSpacing: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Background</div>
//                         <div style={styles.propLabel}>Background Color</div>
//                         <input type="color" value={selectedElement.backgroundColor || '#ffffff'} onChange={(e) => updateElementAndSave(selectedId, { backgroundColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Padding</div>
//                         <div style={styles.propGrid}>
//                           {[['Top', 'paddingTop'], ['Right', 'paddingRight'], ['Bottom', 'paddingBottom'], ['Left', 'paddingLeft']].map(([label, key]) => (
//                             <React.Fragment key={key}>
//                               <label>{label}</label>
//                               <input type="number" value={selectedElement[key] || 0} onChange={(e) => updateElementAndSave(selectedId, { [key]: Number(e.target.value) })} style={styles.propertyInput} />
//                             </React.Fragment>
//                           ))}
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Border</div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Width: {selectedElement.borderWidth || 0}px</div>
//                           <input type="range" min="0" max="10" value={selectedElement.borderWidth || 0} onChange={(e) => updateElement(selectedId, { borderWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                         {selectedElement.borderWidth > 0 && (
//                           <>
//                             <div style={styles.propLabel}>Color</div>
//                             <input type="color" value={selectedElement.borderColor || '#cccccc'} onChange={(e) => updateElementAndSave(selectedId, { borderColor: e.target.value })} style={styles.colorPickerSmall} />
//                             <div style={styles.propLabel}>Style</div>
//                             <select value={selectedElement.borderStyle || 'solid'} onChange={(e) => updateElementAndSave(selectedId, { borderStyle: e.target.value })} style={styles.propertySelect}>
//                               {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                             </select>
//                           </>
//                         )}
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Radius: {selectedElement.borderRadius || 0}px</div>
//                           <input type="range" min="0" max="50" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Shadow</div>
//                         {[['shadowX', 'X Offset'], ['shadowY', 'Y Offset'], ['shadowBlur', 'Blur']].map(([key, label]) => (
//                           <div key={key} style={{ marginBottom: 12 }}>
//                             <div style={styles.propLabel}>{label}: {selectedElement[key] || 0}px</div>
//                             <input type="range" min={key === 'shadowBlur' ? 0 : -20} max={key === 'shadowBlur' ? 30 : 20} value={selectedElement[key] || 0} onChange={(e) => updateElement(selectedId, { [key]: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                           </div>
//                         ))}
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.shadowColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { shadowColor: e.target.value })} style={styles.colorPickerSmall} />
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Content</div>
//                         <textarea
//                           value={selectedElement.isPlaceholder ? getPlaceholderDisplay(selectedElement.content) : (selectedElement.content || '')}
//                           onChange={(e) => {
//                             if (!selectedElement.isPlaceholder) {
//                               updateElement(selectedId, { content: e.target.value });
//                             }
//                           }}
//                           onBlur={() => pushHistory(pagesRef.current)}
//                           rows={4}
//                           style={styles.textarea}
//                           disabled={selectedElement.isPlaceholder}
//                           placeholder={selectedElement.isPlaceholder ? "Placeholder - will be filled with data" : "Enter text..."}
//                         />
//                         <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginTop: 8 }}>
//                           <input type="checkbox" checked={selectedElement.isPlaceholder || false} onChange={(e) => updateElementAndSave(selectedId, { isPlaceholder: e.target.checked })} />
//                           Is Placeholder (filled from resume data)
//                         </label>
//                         {selectedElement.isPlaceholder && (
//                           <div style={{ fontSize: 10, color: '#64748b', marginTop: 4 }}>
//                             ℹ️ This will be replaced with actual resume data
//                           </div>
//                         )}
//                       </div>
//                     </>
//                   )}

//                   {selectedElement.type === 'shape' && (
//                     <>
//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Fill & Stroke</div>
//                         <div style={styles.propLabel}>Fill Color</div>
//                         <input type="color" value={selectedElement.fillColor || '#3b82f6'} onChange={(e) => updateElementAndSave(selectedId, { fillColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Stroke Color</div>
//                         <input type="color" value={selectedElement.strokeColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { strokeColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Stroke Width: {selectedElement.strokeWidth || 0}px</div>
//                           <input type="range" min="0" max="10" value={selectedElement.strokeWidth || 0} onChange={(e) => updateElement(selectedId, { strokeWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Border Radius: {selectedElement.borderRadius || 0}px</div>
//                           <input type="range" min="0" max="200" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Shadow</div>
//                         {[['shadowX', 'X Offset'], ['shadowY', 'Y Offset'], ['shadowBlur', 'Blur']].map(([key, label]) => (
//                           <div key={key} style={{ marginBottom: 12 }}>
//                             <div style={styles.propLabel}>{label}: {selectedElement[key] || 0}px</div>
//                             <input type="range" min={key === 'shadowBlur' ? 0 : -20} max={key === 'shadowBlur' ? 30 : 20} value={selectedElement[key] || 0} onChange={(e) => updateElement(selectedId, { [key]: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                           </div>
//                         ))}
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.shadowColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { shadowColor: e.target.value })} style={styles.colorPickerSmall} />
//                       </div>
//                     </>
//                   )}

//                   {selectedElement.type === 'line' && (
//                     <div style={styles.propSection}>
//                       <div style={styles.propSectionTitle}>Line</div>
//                       <div style={styles.propLabel}>Color</div>
//                       <input type="color" value={selectedElement.strokeColor || '#cbd5e1'} onChange={(e) => updateElementAndSave(selectedId, { strokeColor: e.target.value })} style={styles.colorPickerSmall} />
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Thickness: {selectedElement.strokeWidth || 2}px</div>
//                         <input type="range" min="1" max="10" value={selectedElement.strokeWidth || 2} onChange={(e) => updateElement(selectedId, { strokeWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                       <div style={styles.propLabel}>Style</div>
//                       <select value={selectedElement.borderStyle || 'solid'} onChange={(e) => updateElementAndSave(selectedId, { borderStyle: e.target.value })} style={styles.propertySelect}>
//                         {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                       </select>
//                     </div>
//                   )}

//                   {selectedElement.type === 'image' && (
//                     <div style={styles.propSection}>
//                       <div style={styles.propSectionTitle}>Image</div>
//                       <label style={{ ...styles.uploadLabel, marginBottom: 12 }}>
//                         📁 Choose File
//                         <input type="file" accept="image/*" hidden onChange={(e) => {
//                           const file = e.target.files[0];
//                           if (file) { const r = new FileReader(); r.onload = (ev) => updateElementAndSave(selectedId, { imageSrc: ev.target.result }); r.readAsDataURL(file); }
//                         }} />
//                       </label>
//                       <div style={styles.propLabel}>Object Fit</div>
//                       <select value={selectedElement.objectFit || 'contain'} onChange={(e) => updateElementAndSave(selectedId, { objectFit: e.target.value })} style={styles.propertySelect}>
//                         <option value="contain">Contain</option>
//                         <option value="cover">Cover</option>
//                         <option value="fill">Fill</option>
//                         <option value="scale-down">Scale Down</option>
//                       </select>
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Border Radius: {selectedElement.borderRadius || 0}px</div>
//                         <input type="range" min="0" max="200" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                     </div>
//                   )}

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Border</div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Width: {selectedElement.borderWidth || 0}px</div>
//                       <input type="range" min="0" max="10" value={selectedElement.borderWidth || 0} onChange={(e) => updateElement(selectedId, { borderWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                     {selectedElement.borderWidth > 0 && (
//                       <>
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.borderColor || '#cccccc'} onChange={(e) => updateElementAndSave(selectedId, { borderColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Style</div>
//                         <select value={selectedElement.borderStyle || 'solid'} onChange={(e) => updateElementAndSave(selectedId, { borderStyle: e.target.value })} style={styles.propertySelect}>
//                           {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                         </select>
//                       </>
//                     )}
//                   </div>
//                 </div>
//               )}

//               {rightPanelTab === 'canvas' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Page Size</div>
//                   <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 8, marginBottom: 16 }}>
//                     {Object.keys(PAGE_SIZES).map((key) => (
//                       <button key={key} style={{ padding: '8px', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 500, background: canvasSize.width === PAGE_SIZES[key].width ? '#3b82f6' : '#f1f5f9', color: canvasSize.width === PAGE_SIZES[key].width ? '#fff' : '#475569' }} onClick={() => setCanvasSize(PAGE_SIZES[key])}>
//                         {PAGE_SIZES[key].label}
//                       </button>
//                     ))}
//                   </div>
//                   <div style={styles.propGrid}>
//                     <label>Width</label>
//                     <input type="number" value={canvasSize.width} onChange={(e) => setCanvasSize((s) => ({ ...s, width: Number(e.target.value) }))} style={styles.propertyInput} />
//                     <label>Height</label>
//                     <input type="number" value={canvasSize.height} onChange={(e) => setCanvasSize((s) => ({ ...s, height: Number(e.target.value) }))} style={styles.propertyInput} />
//                   </div>

//                   {/* Canvas Border Styling */}
//                   <div style={styles.sectionTitle}>Canvas Border Style</div>
//                   <div style={styles.propGrid}>
//                     <label>Border Width</label>
//                     <input 
//                       type="number" 
//                       value={canvasBorderWidth} 
//                       onChange={(e) => setCanvasBorderWidth(Number(e.target.value))} 
//                       style={styles.propertyInput} 
//                       min="0" 
//                       max="20"
//                     />
//                   </div>
//                   {canvasBorderWidth > 0 && (
//                     <>
//                       <div style={styles.propGrid}>
//                         <label>Border Color</label>
//                         <input 
//                           type="color" 
//                           value={canvasBorderColor} 
//                           onChange={(e) => setCanvasBorderColor(e.target.value)} 
//                           style={styles.colorPickerSmall} 
//                         />
//                       </div>
//                       <div style={styles.propGrid}>
//                         <label>Border Style</label>
//                         <select 
//                           value={canvasBorderStyle} 
//                           onChange={(e) => setCanvasBorderStyle(e.target.value)} 
//                           style={styles.propertySelect}
//                         >
//                           {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                         </select>
//                       </div>
//                       <div style={styles.propGrid}>
//                         <label>Border Radius</label>
//                         <input 
//                           type="number" 
//                           value={canvasBorderRadius} 
//                           onChange={(e) => setCanvasBorderRadius(Number(e.target.value))} 
//                           style={styles.propertyInput} 
//                           min="0" 
//                           max="100"
//                         />
//                       </div>
//                     </>
//                   )}
//                   <button 
//                     style={{ ...styles.resetBtn, marginTop: 8, background: '#ef4444', color: '#fff' }}
//                     onClick={() => {
//                       setCanvasBorderWidth(0);
//                       setCanvasBorderColor('#cccccc');
//                       setCanvasBorderStyle('solid');
//                       setCanvasBorderRadius(0);
//                     }}
//                   >
//                     Remove Canvas Border
//                   </button>

//                   <div style={styles.sectionTitle}>Pages ({pages.length})</div>
//                   <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
//                     {pages.map((_, i) => (
//                       <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: activePage === i ? '#eff6ff' : '#f8fafc', borderRadius: 8, border: activePage === i ? '1px solid #3b82f6' : '1px solid #e2e8f0', cursor: 'pointer' }} onClick={() => { setActivePage(i); activePageRef.current = i; setSelectedId(null); }}>
//                         <span style={{ fontSize: 13 }}>📄</span>
//                         <span style={{ flex: 1, fontSize: 12, color: activePage === i ? '#1d4ed8' : '#334155', fontWeight: activePage === i ? 600 : 400 }}>Page {i + 1} · {pages[i].length} elements</span>
//                         <button onClick={(e) => { e.stopPropagation(); duplicatePage(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#64748b' }}>⧉</button>
//                         <button onClick={(e) => { e.stopPropagation(); deletePage(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#ef4444' }}>🗑</button>
//                       </div>
//                     ))}
//                     <button onClick={addPage} style={{ padding: '8px', background: '#f0f9ff', border: '1px dashed #3b82f6', borderRadius: 8, color: '#3b82f6', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>+ Add New Page</button>
//                   </div>

//                   <div style={styles.sectionTitle}>Grid Settings</div>
//                   <div style={styles.propGrid}>
//                     <label>Grid Size</label>
//                     <input type="number" value={gridSize} onChange={(e) => setGridSize(Number(e.target.value))} style={styles.propertyInput} />
//                   </div>
//                   <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
//                     <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
//                     Show Grid
//                   </label>
//                   <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
//                     <input type="checkbox" checked={snapEnabled} onChange={(e) => setSnapEnabled(e.target.checked)} />
//                     Snap to Grid
//                   </label>

//                   <div style={styles.sectionTitle}>Export</div>
//                   <button style={styles.exportBtn} onClick={exportHTML}>📄 Export as HTML</button>
//                   <button style={styles.exportBtn} onClick={() => window.print()}>🖨️ Print / PDF</button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         <style>{`
//           @media print {
//             .top-toolbar, .left-sidebar, .right-sidebar, .page-panel { display: none !important; }
//             .canvas-area { padding: 0 !important; background: white !important; }
//           }
//           .no-scrollbar::-webkit-scrollbar {
//             display: none;
//           }
//           .no-scrollbar {
//             scrollbar-width: none;
//           }
//           textarea.no-scrollbar {
//             overflow: hidden !important;
//           }
//         `}</style>
//       </div>
//     </DndProvider>
//   );
// }

// const styles = {
//   app: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif' },
//   topToolbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', height: 56, background: '#1e293b', borderBottom: '1px solid #334155', flexShrink: 0 },
//   logoSection: { display: 'flex', alignItems: 'center', gap: 12 },
//   logo: { fontSize: 28, cursor: 'pointer', color: '#38bdf8' },
//   templateNameInput: { background: 'transparent', border: 'none', color: '#f1f5f9', fontSize: 14, fontWeight: 500, outline: 'none', width: 200 },
//   toolsSection: { display: 'flex', alignItems: 'center', gap: 4, background: '#0f172a', padding: '4px 8px', borderRadius: 8 },
//   actionsSection: { display: 'flex', gap: 8 },
//   iconBtn: { width: 32, height: 32, borderRadius: 6, border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' },
//   actionBtn: { padding: '6px 12px', borderRadius: 6, border: 'none', background: '#334155', color: '#f1f5f9', cursor: 'pointer', fontSize: 12, fontWeight: 500 },
//   divider: { width: 1, height: 24, background: '#334155', margin: '0 4px' },
//   zoomValue: { color: '#94a3b8', fontSize: 12, minWidth: 45, textAlign: 'center' },
//   mainContent: { display: 'flex', flex: 1, overflow: 'hidden' },
//   leftSidebar: { width: 260, background: '#f8fafc', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0 },
//   pagePanel: { width: 100, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' },
//   rightSidebar: { width: 300, background: '#ffffff', borderLeft: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto' },
//   sidebarTabs: { display: 'flex', borderBottom: '1px solid #e2e8f0', padding: '0 8px' },
//   sidebarTab: { flex: 1, padding: '10px 8px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12, fontWeight: 500, borderRadius: '8px 8px 0 0' },
//   sidebarContent: { flex: 1, overflowY: 'auto', padding: 16 },
//   sectionTitle: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '16px 0 8px', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' },
//   draggableGrid: { display: 'grid', gridTemplateColumns: '1fr', gap: 6, marginBottom: 8 },
//   canvasArea: { flex: 1, background: '#cbd5e1', overflow: 'auto', position: 'relative', cursor: 'default' },
//   canvasInfo: { position: 'fixed', bottom: 12, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.65)', color: '#fff', padding: '4px 14px', borderRadius: 20, fontSize: 11, pointerEvents: 'none', zIndex: 100 },
//   onCanvasBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 8, marginBottom: 12 },
//   layerControls: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 12, color: '#64748b' },
//   clearBtn: { padding: '4px 8px', background: '#fee2e2', border: 'none', borderRadius: 4, color: '#ef4444', cursor: 'pointer', fontSize: 10 },
//   layerItem: { display: 'flex', alignItems: 'center', gap: 8, padding: '8px', borderRadius: 6, marginBottom: 4, cursor: 'pointer', transition: 'all 0.15s' },
//   layerIcon: { fontSize: 14, width: 24 },
//   layerName: { flex: 1, fontSize: 12, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
//   layerBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, opacity: 0.6, padding: '2px 4px' },
//   propertyHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #e2e8f0' },
//   propertyType: { fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' },
//   propertyIconBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, padding: '4px' },
//   propertyInput: { width: '100%', padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, boxSizing: 'border-box' },
//   propertySelect: { width: '100%', padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, background: '#fff', marginBottom: 8 },
//   rangeInput: { width: '100%', margin: '4px 0 10px' },
//   colorPicker: { width: '100%', height: 40, border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', marginBottom: 12 },
//   colorPickerSmall: { width: '100%', height: 32, border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', marginBottom: 10 },
//   alignGrid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4, marginBottom: 12 },
//   alignBtn: { padding: '6px', border: '1px solid #e2e8f0', borderRadius: 4, background: '#f8fafc', cursor: 'pointer', fontSize: 11 },
//   layerOrderGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginBottom: 12 },
//   layerOrderBtn: { padding: '6px', border: '1px solid #e2e8f0', borderRadius: 4, background: '#f8fafc', cursor: 'pointer', fontSize: 11 },
//   exportBtn: { width: '100%', padding: '10px', marginBottom: 8, background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 12 },
//   uploadLabel: { display: 'block', padding: '10px', background: '#eff6ff', border: '1px dashed #3b82f6', borderRadius: 8, textAlign: 'center', cursor: 'pointer', fontSize: 12, color: '#3b82f6', marginBottom: 8 },
//   resetBtn: { width: '100%', padding: '8px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 11, marginBottom: 16 },
//   themeBtn: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', width: '100%', marginBottom: 8 },
//   noSelection: { textAlign: 'center', padding: 60, color: '#94a3b8' },
//   propSection: { marginBottom: 20 },
//   propSectionTitle: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '0 0 8px', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' },
//   propGrid: { display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 12px', alignItems: 'center', marginBottom: 12, fontSize: 12, color: '#475569' },
//   propLabel: { fontSize: 11, color: '#64748b', marginBottom: 2 },
//   textarea: { width: '100%', padding: '8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, resize: 'vertical', fontFamily: 'monospace', boxSizing: 'border-box' },
//   customFontSection: { marginBottom: 16 },
//   customFontLabel: { display: 'block', padding: '8px', background: '#f0f9ff', border: '1px dashed #3b82f6', borderRadius: 8, textAlign: 'center', cursor: 'pointer', fontSize: 12, color: '#3b82f6', marginBottom: 8 },
//   customFontList: { display: 'flex', flexWrap: 'wrap', gap: 4 },
//   customFontBadge: { padding: '2px 6px', background: '#e2e8f0', borderRadius: 4, fontSize: 10, color: '#475569' },
//   fontItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #e2e8f0' },
//   fontApplyBtn: { padding: '2px 8px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 10 },
// };

// export default TemplateBuilder;


















// // components/TemplateBuilder.jsx
// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { DndProvider, useDrag, useDrop } from 'react-dnd';
// import { HTML5Backend } from 'react-dnd-html5-backend';
// import toast, { Toaster } from 'react-hot-toast';

// const API_URL = 'http://localhost:8000';

// // ─── Placeholder helpers ──────────────────────────────────────────────────────
// const PLACEHOLDER_DISPLAY_MAP = {
//   '{{name}}': 'Name',
//   '{{title}}': 'Title',
//   '{{contact}}': 'Contact',
//   '{{professional_summary}}': 'Professional Summary',
//   '{{skills}}': 'Skills',
//   '{{experience}}': 'Experience',
//   '{{education}}': 'Education',
//   '{{projects}}': 'Projects',
//   '{{certifications}}': 'Certifications',
//   '{{languages}}': 'Languages',
//   '{{content}}': 'Content',
//   '{{section}}': 'Section',
//   '{{preamble}}': 'Header',
// };

// const isPlaceholderTag = (s) =>
//   typeof s === 'string' && s.startsWith('{{') && s.endsWith('}}');

// const getPlaceholderDisplay = (content) => {
//   if (!content || typeof content !== 'string') return content;
//   if (isPlaceholderTag(content)) {
//     return PLACEHOLDER_DISPLAY_MAP[content] || content.slice(2, -2).replace(/_/g, ' ');
//   }
//   return content;
// };

// function resolveDisplayText(el) {
//   const raw = el.content || '';
//   if (el.isPlaceholder && isPlaceholderTag(raw)) {
//     return getPlaceholderDisplay(raw);
//   }
//   if (raw && !isPlaceholderTag(raw)) return raw;
//   return getPlaceholderDisplay(raw) || '';
// }

// // ─── Constants ────────────────────────────────────────────────────────────────
// const FONT_FAMILIES = [
//   'Arial', 'Georgia', 'Times New Roman', 'Helvetica', 'Verdana',
//   'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins',
//   'Playfair Display', 'Merriweather', 'Courier New', 'Inter',
//   'Comic Neue', 'Nunito', 'Raleway', 'Oswald', 'Roboto Mono',
// ];

// const FONT_WEIGHTS = [
//   { value: '100', label: 'Thin (100)' }, { value: '200', label: 'Extra Light (200)' },
//   { value: '300', label: 'Light (300)' }, { value: '400', label: 'Regular (400)' },
//   { value: '500', label: 'Medium (500)' }, { value: '600', label: 'Semi Bold (600)' },
//   { value: '700', label: 'Bold (700)' }, { value: '800', label: 'Extra Bold (800)' },
//   { value: '900', label: 'Black (900)' },
// ];

// const TEXT_ALIGNS = [
//   { value: 'left', label: 'Left', icon: '⬅️' },
//   { value: 'center', label: 'Center', icon: '↔️' },
//   { value: 'right', label: 'Right', icon: '➡️' },
//   { value: 'justify', label: 'Justify', icon: '⬍' },
// ];

// const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset'];

// const PAGE_SIZES = {
//   A4: { width: 794, height: 1123, label: 'A4' },
//   Letter: { width: 816, height: 1056, label: 'Letter' },
//   Legal: { width: 816, height: 1404, label: 'Legal' },
//   Square: { width: 800, height: 800, label: 'Square' },
//   Social: { width: 1080, height: 1080, label: 'Social (1:1)' },
//   Banner: { width: 1200, height: 628, label: 'Banner (1.91:1)' },
// };

// const THEMES = [
//   { name: 'Classic White', bg: '#ffffff', textColor: '#1e293b' },
//   { name: 'Dark Professional', bg: '#1e293b', textColor: '#f1f5f9' },
//   { name: 'Elegant Ivory', bg: '#fef3c7', textColor: '#78350f' },
//   { name: 'Modern Teal', bg: '#f0fdfa', textColor: '#134e4a' },
//   { name: 'Executive Blue', bg: '#0f172a', textColor: '#f8fafc' },
//   { name: 'Soft Pink', bg: '#fdf2f8', textColor: '#831843' },
//   { name: 'Minimal Gray', bg: '#f8fafc', textColor: '#0f172a' },
//   { name: 'Bold Dark', bg: '#000000', textColor: '#ffffff' },
// ];

// // Sidebar items
// const SIDEBAR_ITEMS = [
//   { group: 'Resume Fields', type: 'text', label: 'Name', placeholder: '{{name}}', defaultProps: { content: '{{name}}', isPlaceholder: true, fontSize: 16, fontWeight: '700', fontFamily: 'Georgia', fontColor: '#000000', width: 300, height: 48 } },
//   { group: 'Resume Fields', type: 'text', label: 'Title', placeholder: '{{title}}', defaultProps: { content: '{{title}}', isPlaceholder: true, fontSize: 16, fontWeight: '500', fontFamily: 'Arial', fontColor: '#000000', width: 300, height: 36 } },
//   { group: 'Resume Fields', type: 'text', label: 'Contact', placeholder: '{{contact}}', defaultProps: { content: '{{contact}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 30 } },
//   { group: 'Resume Fields', type: 'text', label: 'Summary', placeholder: '{{professional_summary}}', defaultProps: { content: '{{professional_summary}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 100 } },
//   { group: 'Resume Fields', type: 'text', label: 'Skills', placeholder: '{{skills}}', defaultProps: { content: '{{skills}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 300, height: 80 } },
//   { group: 'Resume Fields', type: 'text', label: 'Experience', placeholder: '{{experience}}', defaultProps: { content: '{{experience}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 450, height: 200 } },
//   { group: 'Resume Fields', type: 'text', label: 'Education', placeholder: '{{education}}', defaultProps: { content: '{{education}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 100 } },
//   { group: 'Resume Fields', type: 'text', label: 'Projects', placeholder: '{{projects}}', defaultProps: { content: '{{projects}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 150 } },
//   { group: 'Resume Fields', type: 'text', label: 'Certifications', placeholder: '{{certifications}}', defaultProps: { content: '{{certifications}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 300, height: 80 } },
//   { group: 'Resume Fields', type: 'text', label: 'Languages', placeholder: '{{languages}}', defaultProps: { content: '{{languages}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 200, height: 60 } },

//   { group: 'Text Elements', type: 'text', label: 'Heading 1', placeholder: null, defaultProps: { content: 'Heading 1', fontSize: 32, fontWeight: '700', fontFamily: 'Georgia', fontColor: '#000000', width: 300, height: 50 } },
//   { group: 'Text Elements', type: 'text', label: 'Heading 2', placeholder: null, defaultProps: { content: 'Heading 2', fontSize: 24, fontWeight: '600', fontFamily: 'Georgia', fontColor: '#000000', width: 280, height: 42 } },
//   { group: 'Text Elements', type: 'text', label: 'Heading 3', placeholder: null, defaultProps: { content: 'Heading 3', fontSize: 20, fontWeight: '600', fontFamily: 'Arial', fontColor: '#000000', width: 260, height: 36 } },
//   { group: 'Text Elements', type: 'text', label: 'Body Text', placeholder: null, defaultProps: { content: 'Lorem ipsum dolor sit amet...', fontSize: 14, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 350, height: 100 } },
//   { group: 'Text Elements', type: 'text', label: 'Small Text', placeholder: null, defaultProps: { content: 'Small caption text', fontSize: 11, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 200, height: 28 } },

//   { group: 'Shapes', type: 'shape', label: 'Rectangle', placeholder: null, defaultProps: { fillColor: '#3b82f6', width: 150, height: 100, borderRadius: 0 } },
//   { group: 'Shapes', type: 'shape', label: 'Rounded Rect', placeholder: null, defaultProps: { fillColor: '#10b981', width: 150, height: 100, borderRadius: 12 } },
//   { group: 'Shapes', type: 'shape', label: 'Circle', placeholder: null, defaultProps: { fillColor: '#ef4444', width: 100, height: 100, borderRadius: 50 } },
//   { group: 'Shapes', type: 'shape', label: 'Square', placeholder: null, defaultProps: { fillColor: '#f59e0b', width: 100, height: 100, borderRadius: 0 } },

//   { group: 'Lines & Borders', type: 'line', label: 'Horizontal Line', placeholder: null, defaultProps: { strokeColor: '#cbd5e1', strokeWidth: 2, width: 300, height: 2 } },
//   { group: 'Lines & Borders', type: 'line', label: 'Vertical Line', placeholder: null, defaultProps: { strokeColor: '#cbd5e1', strokeWidth: 2, width: 2, height: 150 } },
//   { group: 'Lines & Borders', type: 'line', label: 'Dashed Line', placeholder: null, defaultProps: { strokeColor: '#64748b', strokeWidth: 2, width: 300, height: 2, borderStyle: 'dashed' } },

//   { group: 'Media', type: 'image', label: 'Image', placeholder: null, defaultProps: { width: 150, height: 150, objectFit: 'contain' } },
//   { group: 'Media', type: 'image', label: 'Profile Photo', placeholder: null, defaultProps: { width: 120, height: 120, borderRadius: 60, objectFit: 'cover' } },
// ];

// // ─── Dummy data map ───────────────────────────────────────────────────────────
// const DUMMY_DATA_MAP = {
//   '{{name}}': 'Olivia Wilson',
//   '{{title}}': 'Sales Representative',
//   '{{contact}}': '+123-456-7890 | hello@reallygreatsite.com | www.reallygreatsite.com | 123 Anywhere St., Any City, ST 12345',
//   '{{professional_summary}}': 'I am a Sales Representative — a professional who initializes and manages relationships with customers. They serve as their point of contact and lead from initial outreach through making the final purchase.',
//   '{{skills}}': 'Sales Strategies, Negotiation Skills, Problem-Solving, Time Management, Presentation Skills, Networking, Market Research, Team Collaboration',
//   '{{experience}}': 'Sales Representative — Ginyard International Co. (2021–2025)\n• Developed and executed sales strategies, resulting in 25% increase in annual revenue\n• Managed a portfolio of 50+ clients, achieving a 95% customer retention rate\n• Conducted market research to identify new business opportunities\n\nFMCG Sales Agent — Timmerman Industries (2017–2021)\n• Prospected and qualified leads through cold calling and networking events\n• Increased sales by 20% through effective upselling and cross-selling strategies',
//   '{{education}}': 'Bachelor of Business Management\nBorcelle University\n2020 - 2023',
//   '{{projects}}': 'Regional Sales Expansion — Opened 3 new territory markets with 40% revenue uplift\nClient Retention Program — Reduced churn by 18% through proactive account management',
//   '{{certifications}}': 'Certified Sales Professional (CSP) | HubSpot Sales Certification | Google Analytics Certified',
//   '{{languages}}': 'English (Native) | Spanish (Fluent)',
//   '{{content}}': 'Bailey Dupont\nWardiere Inc. / CEO\nPhone: 123-456-7890\nEmail: hello@reallygreatsite.com',
//   '{{section}}': 'Additional section content goes here.',
//   '{{preamble}}': 'Olivia Wilson',
// };

// // ─── Preview Modal ────────────────────────────────────────────────────────────
// function PreviewModal({ pages, canvasSize, background, templateName, onClose }) {
//   const renderEl = (el) => {
//     if (el.visible === false) return null;
//     const base = {
//       position: 'absolute',
//       left: el.x,
//       top: el.y,
//       width: el.width,
//       height: el.height,
//       transform: `rotate(${el.rotation || 0}deg)`,
//       opacity: el.opacity ?? 1,
//       zIndex: el.zIndex || 0,
//       boxSizing: 'border-box',
//     };

//     if (el.type === 'text') {
//       const text = resolveDisplayText(el);
//       if (!text) return null;
//       return (
//         <div key={el.id} style={{
//           ...base,
//           fontFamily: el.fontFamily || 'Arial, sans-serif',
//           fontSize: `${el.fontSize || 16}px`,
//           fontWeight: el.fontWeight || '400',
//           color: el.fontColor || '#000000',
//           textAlign: el.textAlign || 'left',
//           lineHeight: el.lineHeight || 1.5,
//           letterSpacing: `${el.letterSpacing || 0}px`,
//           backgroundColor: 'transparent',
//           border: 'none',
//           borderRadius: el.borderRadius || 0,
//           padding: `${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px`,
//           whiteSpace: 'pre-wrap',
//           wordBreak: 'break-word',
//           overflow: 'hidden',
//         }}>
//           {text}
//         </div>
//       );
//     }
//     if (el.type === 'shape') {
//       return (
//         <div key={el.id} style={{
//           ...base,
//           backgroundColor: el.fillColor || '#3b82f6',
//           borderRadius: el.borderRadius || 0,
//           border: el.strokeWidth ? `${el.strokeWidth}px ${el.borderStyle || 'solid'} ${el.strokeColor || '#000'}` : 'none',
//         }} />
//       );
//     }
//     if (el.type === 'line') {
//       return <div key={el.id} style={{ ...base, backgroundColor: el.strokeColor || '#cbd5e1' }} />;
//     }
//     if (el.type === 'image' && el.imageSrc) {
//       return (
//         <div key={el.id} style={{ ...base, overflow: 'hidden', borderRadius: el.borderRadius || 0 }}>
//           <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: el.objectFit || 'contain' }} />
//         </div>
//       );
//     }
//     return null;
//   };

//   return (
//     <div style={previewStyles.overlay} onClick={onClose}>
//       <div style={previewStyles.modal} onClick={(e) => e.stopPropagation()}>
//         <div style={previewStyles.header}>
//           <span style={{ fontSize: 20 }}>👁</span>
//           <div style={{ flex: 1, marginLeft: 12 }}>
//             <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15 }}>{templateName} — Preview</div>
//             <div style={{ color: '#64748b', fontSize: 11 }}>Filled with dummy data</div>
//           </div>
//           <button onClick={onClose} style={previewStyles.closeBtn}>Close</button>
//         </div>
//         <div style={previewStyles.scrollArea}>
//           {pages.map((pageElements, pi) => (
//             <div key={pi} style={{
//               width: canvasSize.width, minHeight: canvasSize.height,
//               backgroundColor: background.image ? 'transparent' : (background.color || '#ffffff'),
//               backgroundImage: background.image ? `url(${background.image})` : 'none',
//               backgroundSize: 'cover', backgroundPosition: 'center',
//               position: 'relative', margin: '0 auto 32px',
//               boxShadow: '0 24px 80px rgba(0,0,0,0.5)', overflow: 'hidden',
//             }}>
//               {[...pageElements]
//                 .filter((el) => el.visible !== false)
//                 .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                 .map((el) => renderEl(el))}
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// const previewStyles = {
//   overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 },
//   modal: { background: '#0f172a', borderRadius: 16, border: '1px solid #1e3a5f', width: '90vw', maxWidth: 900, maxHeight: '92vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' },
//   header: { display: 'flex', alignItems: 'center', padding: '14px 20px', borderBottom: '1px solid #1e293b', flexShrink: 0 },
//   scrollArea: { flex: 1, overflowY: 'auto', background: '#e2e8f0', padding: '40px 24px' },
//   closeBtn: { padding: '6px 14px', background: '#334155', color: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12 },
// };

// // ─── Save Success Modal ───────────────────────────────────────────────────────
// function SaveSuccessModal({ templateName, onClose, onGoGallery, onPreview }) {
//   return (
//     <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 99998, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
//       <div style={{ background: '#1e293b', borderRadius: 20, padding: 40, maxWidth: 440, width: '90%', border: '1px solid #334155', textAlign: 'center' }}>
//         <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
//         <h2 style={{ color: '#f1f5f9', margin: '0 0 8px', fontSize: 22 }}>Template Saved!</h2>
//         <p style={{ color: '#94a3b8', marginBottom: 28, fontSize: 14 }}>
//           <strong style={{ color: '#38bdf8' }}>{templateName}</strong> has been saved.
//         </p>
//         <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
//           <button onClick={onPreview} style={{ padding: '12px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>Preview</button>
//           <button onClick={onGoGallery} style={{ padding: '12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>Go to Gallery</button>
//           <button onClick={onClose} style={{ padding: '10px', background: 'transparent', color: '#64748b', border: '1px solid #334155', borderRadius: 10, cursor: 'pointer', fontSize: 13 }}>Continue Editing</button>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Custom Font Upload ───────────────────────────────────────────────────────
// function CustomFontUpload({ onFontAdded }) {
//   const [customFonts, setCustomFonts] = useState([]);
//   const handleFontUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;
//     if (!file.name.match(/\.(ttf|otf|woff|woff2)$/i)) { toast.error('Please upload TTF, OTF, WOFF, or WOFF2'); return; }
//     const reader = new FileReader();
//     reader.onload = (event) => {
//       const fontName = file.name.replace(/\.[^/.]+$/, '');
//       setCustomFonts([...customFonts, { name: fontName }]);
//       onFontAdded(fontName);
//       toast.success(`Font "${fontName}" added!`);
//     };
//     reader.readAsDataURL(file);
//   };
//   return (
//     <div style={styles.customFontSection}>
//       <label style={styles.customFontLabel}>
//         📁 Upload Custom Font
//         <input type="file" accept=".ttf,.otf,.woff,.woff2" hidden onChange={handleFontUpload} />
//       </label>
//       {customFonts.length > 0 && (
//         <div style={styles.customFontList}>
//           {customFonts.map((font, i) => <span key={i} style={styles.customFontBadge}>{font.name}</span>)}
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── Draggable Sidebar Item ───────────────────────────────────────────────────
// function DraggableItem({ item, isOnCanvas, onMouseEnter, onMouseLeave }) {
//   const [{ isDragging }, drag] = useDrag(() => ({
//     type: 'SIDEBAR_ELEMENT',
//     item: { type: item.type, defaultProps: item.defaultProps, label: item.label },
//     collect: (m) => ({ isDragging: !!m.isDragging() }),
//   }), [item]);

//   return (
//     <div ref={drag} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} style={{
//       padding: '8px 12px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10,
//       fontSize: 13, userSelect: 'none', cursor: isDragging ? 'grabbing' : 'grab',
//       opacity: isDragging ? 0.5 : 1,
//       background: isOnCanvas ? '#f0f9ff' : '#f8fafc',
//       border: isOnCanvas ? '1px solid #38bdf8' : '1px solid #e2e8f0', marginBottom: 6,
//     }}>
//       <span>{item.label}</span>
//       {isOnCanvas && <span style={{ marginLeft: 'auto', background: '#38bdf8', color: '#fff', borderRadius: 10, fontSize: 9, padding: '2px 6px' }}>on canvas</span>}
//     </div>
//   );
// }

// // ─── Canvas Drop Zone ─────────────────────────────────────────────────────────
// function CanvasDropZone({ children, onDrop, onCanvasClick, onWheel, canvasRectRef, style }) {
//   const dropRef = useRef(null);
//   const [, drop] = useDrop(() => ({
//     accept: 'SIDEBAR_ELEMENT',
//     drop: (item, monitor) => {
//       const offset = monitor.getClientOffset();
//       if (!offset || !dropRef.current) return;
//       const rect = dropRef.current.getBoundingClientRect();
//       if (canvasRectRef) canvasRectRef.current = rect;
//       onDrop(item, offset.x - rect.left, offset.y - rect.top);
//     },
//   }), [onDrop]);

//   const setRef = useCallback((el) => {
//     dropRef.current = el;
//     drop(el);
//     if (canvasRectRef) canvasRectRef.current = el ? el.getBoundingClientRect() : null;
//   }, [drop]);

//   return (
//     <div ref={setRef} style={style} onMouseDown={onCanvasClick} onWheel={onWheel}>
//       {children}
//     </div>
//   );
// }

// // ─── Resize Handles ───────────────────────────────────────────────────────────
// function ResizeHandles({ onResizeStart }) {
//   const handles = [
//     { p: 'nw', s: { top: -4, left: -4, cursor: 'nw-resize' } },
//     { p: 'n', s: { top: -4, left: '50%', transform: 'translateX(-50%)', cursor: 'n-resize' } },
//     { p: 'ne', s: { top: -4, right: -4, cursor: 'ne-resize' } },
//     { p: 'e', s: { top: '50%', right: -4, transform: 'translateY(-50%)', cursor: 'e-resize' } },
//     { p: 'se', s: { bottom: -4, right: -4, cursor: 'se-resize' } },
//     { p: 's', s: { bottom: -4, left: '50%', transform: 'translateX(-50%)', cursor: 's-resize' } },
//     { p: 'sw', s: { bottom: -4, left: -4, cursor: 'sw-resize' } },
//     { p: 'w', s: { top: '50%', left: -4, transform: 'translateY(-50%)', cursor: 'w-resize' } },
//   ];
//   return handles.map((h, i) => (
//     <div key={i} style={{ position: 'absolute', width: 8, height: 8, background: '#3b82f6', border: '1.5px solid white', borderRadius: 2, zIndex: 10000, ...h.s }}
//       onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); onResizeStart(e, h.p); }} />
//   ));
// }

// // ─── Canvas Element ───────────────────────────────────────────────────────────
// function CanvasElement({ element, isSelected, isHighlighted, zoom, onSelect, onDragStart, onResizeStart, onDoubleClick, editingId, editContent, setEditContent, onEditBlur, viewDataMode }) {
//   const isPlaceholder = element.isPlaceholder && isPlaceholderTag(element.content);

//   // In view data mode, show dummy data instead of placeholder label
//   let displayText;
//   if (viewDataMode && isPlaceholder) {
//     displayText = DUMMY_DATA_MAP[element.content] || getPlaceholderDisplay(element.content);
//   } else {
//     displayText = resolveDisplayText(element);
//   }

//   const baseStyle = {
//     position: 'absolute',
//     left: element.x * zoom, top: element.y * zoom,
//     width: element.width * zoom, height: element.height * zoom,
//     transform: `rotate(${element.rotation || 0}deg)`,
//     zIndex: (element.zIndex || 0) + (isSelected ? 1000 : 0),
//     opacity: element.opacity ?? 1,
//     cursor: 'move', boxSizing: 'border-box',
//     boxShadow: element.shadowX || element.shadowY
//       ? `${element.shadowX || 0}px ${element.shadowY || 0}px ${element.shadowBlur || 0}px ${element.shadowColor || 'rgba(0,0,0,0.2)'}` : 'none',
//   };

//   if (element.type === 'text') {
//     // In view data mode, placeholder boxes show data with no dashed border
//     const showAsPlaceholder = isPlaceholder && !viewDataMode;
//     const showAsData = isPlaceholder && viewDataMode;

//     return (
//       <div style={{
//         ...baseStyle,
//         fontFamily: element.fontFamily || 'Arial',
//         fontSize: `${(element.fontSize || 16) * zoom}px`,
//         fontWeight: element.fontWeight || '400',
//         color: showAsData ? (element.fontColor === '#64748b' ? '#1e293b' : element.fontColor || '#1e293b') : (element.fontColor || '#000000'),
//         textAlign: element.textAlign || 'left',
//         lineHeight: element.lineHeight || 1.4,
//         letterSpacing: `${(element.letterSpacing || 0) * zoom}px`,
//         backgroundColor: showAsPlaceholder ? 'rgba(56, 189, 248, 0.08)' : showAsData ? 'rgba(16,185,129,0.06)' : (element.backgroundColor || 'transparent'),
//         padding: `${(element.paddingTop || 0) * zoom}px ${(element.paddingRight || 0) * zoom}px ${(element.paddingBottom || 0) * zoom}px ${(element.paddingLeft || 0) * zoom}px`,
//         border: showAsPlaceholder
//           ? `1px dashed #38bdf8`
//           : showAsData
//             ? `1px dashed #10b981`
//             : element.borderWidth
//               ? `${element.borderWidth * zoom}px ${element.borderStyle || 'solid'} ${element.borderColor || '#ccc'}`
//               : 'none',
//         borderRadius: (element.borderRadius || 0) * zoom,
//         outline: isSelected ? '2px solid #3b82f6' : isHighlighted ? '2px solid #f59e0b' : 'none',
//         outlineOffset: '2px',
//         whiteSpace: 'pre-wrap',
//         wordBreak: 'break-word',
//         overflow: 'hidden',
//       }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//         onDoubleClick={() => onDoubleClick(element.id, element.content)}
//       >
//         {editingId === element.id ? (
//           <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)}
//             onBlur={onEditBlur} onKeyDown={(e) => { if (e.key === 'Escape') onEditBlur(); }}
//             autoFocus
//             style={{ width: '100%', height: '100%', border: 'none', background: 'transparent', resize: 'none', font: 'inherit', outline: 'none', overflow: 'hidden' }}
//           />
//         ) : (
//           <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>{displayText}</div>
//         )}
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'shape') {
//     return (
//       <div style={{
//         ...baseStyle,
//         backgroundColor: element.fillColor || '#3b82f6',
//         border: element.strokeWidth ? `${element.strokeWidth * zoom}px ${element.borderStyle || 'solid'} ${element.strokeColor || '#000'}` : 'none',
//         borderRadius: (element.borderRadius || 0) * zoom,
//         outline: isSelected ? '2px solid #3b82f6' : isHighlighted ? '2px solid #f59e0b' : 'none',
//         outlineOffset: '2px',
//       }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'line') {
//     return (
//       <div style={{
//         ...baseStyle,
//         backgroundColor: element.strokeColor || '#cbd5e1',
//         borderRadius: (element.borderRadius || 0) * zoom,
//         outline: isSelected ? '2px solid #3b82f6' : isHighlighted ? '2px solid #f59e0b' : 'none',
//         outlineOffset: '2px',
//       }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'image') {
//     return (
//       <div style={{
//         ...baseStyle,
//         borderRadius: (element.borderRadius || 0) * zoom,
//         border: element.borderWidth ? `${element.borderWidth * zoom}px ${element.borderStyle || 'solid'} ${element.borderColor || '#ccc'}` : 'none',
//         overflow: 'hidden',
//         outline: isSelected ? '2px solid #3b82f6' : isHighlighted ? '2px solid #f59e0b' : 'none',
//         outlineOffset: '2px',
//         display: 'flex', alignItems: 'center', justifyContent: 'center',
//         backgroundColor: element.backgroundColor || 'transparent',
//       }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {element.imageSrc ? (
//           <img src={element.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: element.objectFit || 'contain', display: 'block' }} />
//         ) : (
//           <div style={{ width: '100%', height: '100%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', color: '#94a3b8' }}>🖼️</div>
//         )}
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   return null;
// }

// // ─── Page Thumbnail ───────────────────────────────────────────────────────────
// function PageThumbnail({ page, pageIndex, isActive, canvasSize, background, onClick, onDelete, onDuplicate }) {
//   const scale = 80 / canvasSize.width;
//   const thumbH = canvasSize.height * scale;
//   return (
//     <div style={{ cursor: 'pointer', marginBottom: 8, position: 'relative' }}>
//       <div style={{
//         width: 80, height: Math.min(thumbH, 120), position: 'relative', overflow: 'hidden', borderRadius: 4,
//         border: isActive ? '2px solid #3b82f6' : '2px solid transparent',
//         background: background.color || '#ffffff',
//         boxShadow: isActive ? '0 0 0 1px #3b82f6' : '0 2px 8px rgba(0,0,0,0.3)',
//       }} onClick={onClick}>
//         {page.slice(0, 20).map((el) => (
//           <div key={el.id} style={{
//             position: 'absolute',
//             left: el.x * scale, top: el.y * scale,
//             width: el.width * scale, height: el.height * scale,
//             backgroundColor: el.type === 'text' ? (el.fontColor || '#94a3b8') : el.type === 'shape' ? (el.fillColor || '#3b82f6') : (el.strokeColor || '#cbd5e1'),
//             opacity: 0.5, borderRadius: (el.borderRadius || 0) * scale,
//           }} />
//         ))}
//       </div>
//       <div style={{ textAlign: 'center', marginTop: 4, fontSize: 9, color: isActive ? '#38bdf8' : '#94a3b8' }}>Page {pageIndex + 1}</div>
//       {/* Action buttons for page */}
//       <div style={{ display: 'flex', justifyContent: 'center', gap: 2, marginTop: 2 }}>
//         <button onClick={(e) => { e.stopPropagation(); onDuplicate(pageIndex); }}
//           style={{ background: '#1e3a5f', border: 'none', borderRadius: 3, color: '#94a3b8', fontSize: 9, cursor: 'pointer', padding: '1px 4px' }} title="Duplicate page">⧉</button>
//         <button onClick={(e) => { e.stopPropagation(); onDelete(pageIndex); }}
//           style={{ background: '#3f1515', border: 'none', borderRadius: 3, color: '#f87171', fontSize: 9, cursor: 'pointer', padding: '1px 4px' }} title="Delete page">🗑</button>
//       </div>
//     </div>
//   );
// }

// // ─── Main Template Builder ────────────────────────────────────────────────────
// function TemplateBuilder() {
//   const navigate = useNavigate();
//   const searchParams = new URLSearchParams(window.location.search);
//   const mode = searchParams.get('mode');
//   const templateId = searchParams.get('templateId');

//   const [pages, setPages] = useState([[]]);
//   const [activePage, setActivePage] = useState(0);
//   const [canvasSize, setCanvasSize] = useState({ width: 794, height: 1123 });
//   const [background, setBackground] = useState({ color: '#ffffff', image: null });
//   const [zoom, setZoom] = useState(0.72);
//   const [pan, setPan] = useState({ x: 0, y: 0 });
//   const [showGrid, setShowGrid] = useState(false);
//   const [snapEnabled, setSnapEnabled] = useState(true);
//   const [gridSize, setGridSize] = useState(10);
//   const [selectedId, setSelectedId] = useState(null);
//   const [editingId, setEditingId] = useState(null);
//   const [editContent, setEditContent] = useState('');
//   const [templateName, setTemplateName] = useState('My Template');
//   const [dragging, setDragging] = useState(null);
//   const [resizing, setResizing] = useState(null);
//   const [isPanning, setIsPanning] = useState(false);
//   const [panStart, setPanStart] = useState({ x: 0, y: 0 });
//   const [activeTab, setActiveTab] = useState('elements');
//   const [rightPanelTab, setRightPanelTab] = useState('properties');
//   const [hoveredPlaceholder, setHoveredPlaceholder] = useState(null);
//   const [showPreview, setShowPreview] = useState(false);
//   const [previewPages, setPreviewPages] = useState(null);
//   const [showSaveSuccess, setShowSaveSuccess] = useState(false);
//   const [history, setHistory] = useState([[[]]]);
//   const [historyIndex, setHistoryIndex] = useState(0);
//   const [customFontsList, setCustomFontsList] = useState([]);
//   const [viewDataMode, setViewDataMode] = useState(false); // NEW: toggle dummy data on canvas

//   // Canvas border (inner vs outer)
//   const [canvasBorderType, setCanvasBorderType] = useState('outer'); // 'inner' | 'outer'
//   const [canvasBorderWidth, setCanvasBorderWidth] = useState(0);
//   const [canvasBorderColor, setCanvasBorderColor] = useState('#cccccc');
//   const [canvasBorderStyle, setCanvasBorderStyle] = useState('solid');
//   const [canvasBorderRadius, setCanvasBorderRadius] = useState(0);
//   const [canvasPadding, setCanvasPadding] = useState(0);
//   const [canvasMargin, setCanvasMargin] = useState(40); // margin around canvas in workspace

//   const pagesRef = useRef([[]]);
//   const activePageRef = useRef(0);
//   const zoomRef = useRef(zoom);
//   const snapRef = useRef(snapEnabled);
//   const gridSizeRef = useRef(gridSize);
//   const canvasRectRef = useRef(null);

//   useEffect(() => { pagesRef.current = pages; }, [pages]);
//   useEffect(() => { activePageRef.current = activePage; }, [activePage]);
//   useEffect(() => { zoomRef.current = zoom; }, [zoom]);
//   useEffect(() => { snapRef.current = snapEnabled; }, [snapEnabled]);
//   useEffect(() => { gridSizeRef.current = gridSize; }, [gridSize]);

//   const elements = pages[activePage] || [];

//   const pushHistory = useCallback((newPages) => {
//     setHistory((prev) => {
//       const trimmed = prev.slice(0, historyIndex + 1);
//       return [...trimmed, JSON.parse(JSON.stringify(newPages))];
//     });
//     setHistoryIndex((prev) => prev + 1);
//   }, [historyIndex]);

//   const undo = useCallback(() => {
//     setHistoryIndex((prev) => {
//       if (prev <= 0) return prev;
//       const nextIdx = prev - 1;
//       setHistory((hist) => {
//         const snapshot = hist[nextIdx] || [[]];
//         setPages(snapshot);
//         pagesRef.current = snapshot;
//         return hist;
//       });
//       return nextIdx;
//     });
//   }, []);

//   const redo = useCallback(() => {
//     setHistoryIndex((prev) => {
//       setHistory((hist) => {
//         if (prev >= hist.length - 1) return hist;
//         const snapshot = hist[prev + 1] || [[]];
//         setPages(snapshot);
//         pagesRef.current = snapshot;
//         return hist;
//       });
//       return prev + 1;
//     });
//   }, []);

//   // Load template — now supports multi-page from backend
//   useEffect(() => {
//     if (mode === 'uploaded') {
//       const raw = sessionStorage.getItem('extractedTemplate');
//       if (!raw) { toast.error('No template data found'); return; }
//       let data;
//       try { data = JSON.parse(raw); } catch { toast.error('Corrupted template data'); return; }

//       let loadedPages;

//       // If backend returned multi-page array
//       if (data.pages && Array.isArray(data.pages) && data.pages.length > 0) {
//         loadedPages = data.pages.map((pg) =>
//           pg.map((el, i) => ({
//             ...el,
//             zIndex: el.zIndex !== undefined ? el.zIndex : i,
//             visible: el.visible !== false,
//             opacity: el.opacity ?? 1,
//             rotation: el.rotation || 0,
//             fontColor: el.fontColor || '#000000',
//           }))
//         );
//         toast.success(`Loaded ${data.pageCount || loadedPages.length} page(s)`);
//       } else {
//         // Fallback: single page from elements array
//         const els = Array.isArray(data.elements) ? data.elements : [];
//         const fixedEls = els.map((el, i) => ({
//           ...el,
//           zIndex: el.zIndex !== undefined ? el.zIndex : i,
//           visible: el.visible !== false,
//           opacity: el.opacity ?? 1,
//           rotation: el.rotation || 0,
//           fontColor: el.fontColor || '#000000',
//         }));
//         loadedPages = [fixedEls];
//         toast.success(`Loaded ${els.length} elements`);
//       }

//       setPages(loadedPages);
//       pagesRef.current = loadedPages;
//       setCanvasSize(data.canvasSize || { width: 794, height: 1123 });
//       setBackground(data.background || { color: '#ffffff', image: null });
//       setTemplateName(data.templateName || 'Uploaded Template');
//       setHistory([JSON.parse(JSON.stringify(loadedPages))]);
//       setHistoryIndex(0);

//     } else if (mode === 'new') {
//       setPages([[]]);
//       pagesRef.current = [[]];
//       setTemplateName('New Template');
//       setHistory([[[]]]);
//       setHistoryIndex(0);
//     } else if (templateId) {
//       const raw = localStorage.getItem('tb_templates');
//       if (raw) {
//         try {
//           const templates = JSON.parse(raw);
//           const tpl = templates.find((t) => t.id === templateId);
//           if (tpl) {
//             const loadedPages = tpl.pages?.length > 0 ? tpl.pages : [tpl.elements || []];
//             setPages(loadedPages);
//             pagesRef.current = loadedPages;
//             setCanvasSize(tpl.canvasSize || { width: 794, height: 1123 });
//             setBackground(tpl.background || { color: '#ffffff', image: null });
//             setTemplateName(tpl.name);
//             setHistory([JSON.parse(JSON.stringify(loadedPages))]);
//             setHistoryIndex(0);
//           }
//         } catch (e) { console.error('Failed to load template:', e); }
//       }
//     }
//   }, [mode, templateId]);

//   const addPage = useCallback(() => {
//     const newPages = [...pagesRef.current, []];
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setActivePage(newPages.length - 1);
//     activePageRef.current = newPages.length - 1;
//     pushHistory(newPages);
//     toast.success(`Page ${newPages.length} added`);
//   }, [pushHistory]);

//   const deletePage = useCallback((idx) => {
//     if (pagesRef.current.length <= 1) { toast.error('Cannot delete the only page'); return; }
//     if (!window.confirm(`Delete Page ${idx + 1}? This cannot be undone.`)) return;
//     const newPages = pagesRef.current.filter((_, i) => i !== idx);
//     setPages(newPages);
//     pagesRef.current = newPages;
//     const nextPage = Math.min(activePageRef.current, newPages.length - 1);
//     setActivePage(nextPage);
//     activePageRef.current = nextPage;
//     pushHistory(newPages);
//     toast.success('Page deleted');
//   }, [pushHistory]);

//   const duplicatePage = useCallback((idx) => {
//     const newPages = [...pagesRef.current];
//     const clone = JSON.parse(JSON.stringify(newPages[idx])).map((el) => ({
//       ...el,
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
//     }));
//     newPages.splice(idx + 1, 0, clone);
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setActivePage(idx + 1);
//     activePageRef.current = idx + 1;
//     pushHistory(newPages);
//     toast.success('Page duplicated');
//   }, [pushHistory]);

//   const addElementFromDrop = useCallback((type, defaultProps, pixelX, pixelY) => {
//     const z = zoomRef.current;
//     const gs = gridSizeRef.current;
//     const snap = (v) => (snapRef.current ? Math.round(v / gs) * gs : v);
//     const canvasX = snap(pixelX / z - (defaultProps.width || 100) / 2);
//     const canvasY = snap(pixelY / z - (defaultProps.height || 50) / 2);
//     const currentPage = pagesRef.current[activePageRef.current] || [];
//     const maxZ = currentPage.reduce((m, el) => Math.max(m, el.zIndex || 0), 0);

//     const newEl = {
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
//       type, x: Math.max(0, canvasX), y: Math.max(0, canvasY),
//       width: defaultProps.width || 100, height: defaultProps.height || 50,
//       zIndex: type === 'text' ? maxZ + 100 : maxZ + 1,
//       rotation: 0, opacity: 1, visible: true, locked: false,
//       fontColor: '#000000',
//       ...defaultProps,
//     };

//     const newPages = pagesRef.current.map((pg, i) =>
//       i === activePageRef.current ? [...pg, newEl] : pg
//     );
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setSelectedId(newEl.id);
//     pushHistory(newPages);
//   }, [pushHistory]);

//   const handleCanvasDrop = useCallback((item, pixelX, pixelY) => {
//     addElementFromDrop(item.type, item.defaultProps, pixelX, pixelY);
//     toast.success(`Added ${item.label}`);
//   }, [addElementFromDrop]);

//   const updateElement = useCallback((id, updates) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.map((el) => (el.id === id ? { ...el, ...updates } : el)) : pg
//       );
//       pagesRef.current = next;
//       return next;
//     });
//   }, []);

//   const updateElementAndSave = useCallback((id, updates) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.map((el) => (el.id === id ? { ...el, ...updates } : el)) : pg
//       );
//       pagesRef.current = next;
//       pushHistory(next);
//       return next;
//     });
//   }, [pushHistory]);

//   const deleteElement = useCallback((id) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.filter((el) => el.id !== id) : pg
//       );
//       pagesRef.current = next;
//       pushHistory(next);
//       return next;
//     });
//     setSelectedId((s) => (s === id ? null : s));
//   }, [pushHistory]);

//   const duplicateElement = useCallback((element) => {
//     const currentPage = pagesRef.current[activePageRef.current] || [];
//     const maxZ = currentPage.reduce((m, el) => Math.max(m, el.zIndex || 0), 0);
//     const newEl = {
//       ...element,
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
//       x: element.x + 20, y: element.y + 20, zIndex: maxZ + 1,
//     };
//     const newPages = pagesRef.current.map((pg, i) =>
//       i === activePageRef.current ? [...pg, newEl] : pg
//     );
//     setPages(newPages);
//     pagesRef.current = newPages;
//     setSelectedId(newEl.id);
//     pushHistory(newPages);
//   }, [pushHistory]);

//   const bringToFront = useCallback((id) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const maxZ = Math.max(...pg.map((el) => el.zIndex || 0), 0);
//     updateElementAndSave(id, { zIndex: maxZ + 1 });
//   }, [updateElementAndSave]);

//   const sendToBack = useCallback((id) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const minZ = Math.min(...pg.map((el) => el.zIndex || 0), 0);
//     updateElementAndSave(id, { zIndex: minZ - 1 });
//   }, [updateElementAndSave]);

//   const alignElement = useCallback((id, alignType) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const el = pg.find((e) => e.id === id);
//     if (!el) return;
//     const { width: cw, height: ch } = canvasSize;
//     const m = {
//       left: { x: 0 }, right: { x: cw - el.width },
//       centerH: { x: (cw - el.width) / 2 }, top: { y: 0 },
//       bottom: { y: ch - el.height }, centerV: { y: (ch - el.height) / 2 },
//     };
//     if (m[alignType]) updateElementAndSave(id, m[alignType]);
//   }, [canvasSize, updateElementAndSave]);

//   const saveTemplate = useCallback(() => {
//     const allEls = pagesRef.current.flat();
//     if (allEls.length === 0) { toast.error('Add some elements first'); return; }
//     const templates = JSON.parse(localStorage.getItem('tb_templates') || '[]');
//     const newTemplate = {
//       id: templateId || Date.now().toString(),
//       name: templateName,
//       pages: pagesRef.current,
//       elements: allEls,
//       canvasSize,
//       background,
//       placeholders: [...new Set(
//         allEls.filter((el) => el.isPlaceholder && isPlaceholderTag(el.content)).map((el) => el.content)
//       )],
//       pageCount: pagesRef.current.length,
//       createdAt: new Date().toISOString(),
//     };
//     const idx = templates.findIndex((t) => t.id === templateId);
//     if (idx >= 0) {
//       templates[idx] = { ...templates[idx], ...newTemplate, id: templates[idx].id };
//     } else {
//       templates.push(newTemplate);
//     }
//     localStorage.setItem('tb_templates', JSON.stringify(templates));
//     setShowSaveSuccess(true);
//     toast.success('Template saved!');
//   }, [templateName, canvasSize, background, templateId]);

//   // View Data on Canvas: apply dummy data to all pages
//   const handleViewData = useCallback(async () => {
//     if (viewDataMode) {
//       // Turn off
//       setViewDataMode(false);
//       toast.success('Showing placeholder layout');
//       return;
//     }
//     // Turn on — use local dummy map (fast, no API call needed)
//     setViewDataMode(true);
//     toast.success('Showing dummy data on canvas');
//   }, [viewDataMode]);

//   const handlePreview = useCallback(async () => {
//     const toastId = toast.loading('Generating preview...');
//     try {
//       const allElements = pagesRef.current.flat();

//       const response = await fetch(`${API_URL}/api/preview-dummy`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           elements: allElements,
//           templateName: templateName,
//           canvasWidth: canvasSize.width,
//         }),
//       });

//       if (!response.ok) throw new Error(`HTTP ${response.status}`);
//       const data = await response.json();

//       if (data.success && Array.isArray(data.elements)) {
//         const filledFlat = data.elements;
//         let offset = 0;
//         const filledPages = pagesRef.current.map((pg) => {
//           const slice = filledFlat.slice(offset, offset + pg.length);
//           offset += pg.length;
//           return slice;
//         });
//         setPreviewPages(filledPages);
//         toast.dismiss(toastId);
//         toast.success('Preview ready!');
//       } else {
//         throw new Error('Invalid response from server');
//       }
//     } catch (e) {
//       toast.dismiss(toastId);
//       // Fallback: fill locally with dummy data map
//       const filledPages = pagesRef.current.map((pg) =>
//         pg.map((el) => {
//           if (el.isPlaceholder && isPlaceholderTag(el.content)) {
//             const val = DUMMY_DATA_MAP[el.content];
//             if (val) {
//               return { ...el, content: val, isPlaceholder: false, backgroundColor: 'transparent', borderWidth: 0, borderStyle: 'none', fontColor: el.fontColor === '#64748b' ? '#1e293b' : el.fontColor };
//             }
//           }
//           return el;
//         })
//       );
//       setPreviewPages(filledPages);
//       toast.dismiss(toastId);
//       toast.success('Preview ready (local data)');
//     }
//     setShowPreview(true);
//   }, [templateName, canvasSize.width]);

//   const exportHTML = useCallback(() => {
//     if (!pagesRef.current) return;
//     const pagesHTML = pagesRef.current.map((pg) => {
//       const elHTML = pg.map((el) => {
//         if (el.type === 'text') {
//           const txt = resolveDisplayText(el);
//           return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;font-family:${el.fontFamily};font-size:${el.fontSize}px;font-weight:${el.fontWeight};color:${el.fontColor || '#000'};text-align:${el.textAlign};white-space:pre-wrap;word-break:break-word;">${txt}</div>`;
//         }
//         if (el.type === 'shape') return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background:${el.fillColor};border-radius:${el.borderRadius || 0}px;"></div>`;
//         if (el.type === 'line') return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background:${el.strokeColor || '#cbd5e1'};"></div>`;
//         if (el.type === 'image' && el.imageSrc) return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background-size:cover;background-image:url(${el.imageSrc});border-radius:${el.borderRadius || 0}px;"></div>`;
//         return '';
//       }).join('');
//       const borderCSS = canvasBorderWidth > 0
//         ? (canvasBorderType === 'outer'
//           ? `border:${canvasBorderWidth}px ${canvasBorderStyle} ${canvasBorderColor};`
//           : `box-shadow:inset 0 0 0 ${canvasBorderWidth}px ${canvasBorderColor};`)
//         : '';
//       return `<div style="width:${canvasSize.width}px;height:${canvasSize.height}px;background-color:${background.color};position:relative;margin:${canvasMargin}px auto;${borderCSS}border-radius:${canvasBorderRadius}px;padding:${canvasPadding}px;box-sizing:border-box;">${elHTML}</div>`;
//     }).join('');
//     const html = `<!DOCTYPE html><html><head><title>${templateName}</title></head><body style="margin:0;background:#e2e8f0">${pagesHTML}</body></html>`;
//     const blob = new Blob([html], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url; a.download = `${templateName}.html`; a.click();
//     URL.revokeObjectURL(url);
//     toast.success('Exported as HTML');
//   }, [templateName, canvasSize, background, canvasBorderWidth, canvasBorderType, canvasBorderStyle, canvasBorderColor, canvasBorderRadius, canvasPadding, canvasMargin]);

//   const onDragStart = useCallback((e, element) => {
//     if (element.locked) return;
//     setDragging({ id: element.id, startX: e.clientX, startY: e.clientY, originalX: element.x, originalY: element.y });
//   }, []);

//   const onResizeStart = useCallback((e, element, direction) => {
//     setResizing({ id: element.id, startX: e.clientX, startY: e.clientY, originalWidth: element.width, originalHeight: element.height, originalX: element.x, originalY: element.y, direction });
//   }, []);

//   const onWheel = useCallback((e) => {
//     if (e.ctrlKey || e.metaKey) {
//       e.preventDefault();
//       setZoom((z) => Math.max(0.3, Math.min(3, z + (e.deltaY > 0 ? -0.05 : 0.05))));
//     } else if (e.shiftKey) {
//       e.preventDefault();
//       setPan((p) => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
//     }
//   }, []);

//   useEffect(() => {
//     const snap = (v, gs) => (snapRef.current ? Math.round(v / gs) * gs : v);
//     const handleMouseMove = (e) => {
//       const gs = gridSizeRef.current;
//       const z = zoomRef.current;
//       if (dragging) {
//         updateElement(dragging.id, {
//           x: snap(dragging.originalX + (e.clientX - dragging.startX) / z, gs),
//           y: snap(dragging.originalY + (e.clientY - dragging.startY) / z, gs),
//         });
//       }
//       if (resizing) {
//         const dx = (e.clientX - resizing.startX) / z;
//         const dy = (e.clientY - resizing.startY) / z;
//         let nw = resizing.originalWidth, nh = resizing.originalHeight;
//         let nx = resizing.originalX, ny = resizing.originalY;
//         if (resizing.direction.includes('e')) nw = Math.max(20, resizing.originalWidth + dx);
//         if (resizing.direction.includes('w')) { nw = Math.max(20, resizing.originalWidth - dx); nx = resizing.originalX + (resizing.originalWidth - nw); }
//         if (resizing.direction.includes('s')) nh = Math.max(20, resizing.originalHeight + dy);
//         if (resizing.direction.includes('n')) { nh = Math.max(20, resizing.originalHeight - dy); ny = resizing.originalY + (resizing.originalHeight - nh); }
//         updateElement(resizing.id, { width: snap(nw, gs), height: snap(nh, gs), x: snap(nx, gs), y: snap(ny, gs) });
//       }
//       if (isPanning) setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
//     };
//     const handleMouseUp = () => {
//       if (dragging || resizing) pushHistory(pagesRef.current);
//       setDragging(null); setResizing(null); setIsPanning(false);
//     };
//     window.addEventListener('mousemove', handleMouseMove);
//     window.addEventListener('mouseup', handleMouseUp);
//     return () => { window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseup', handleMouseUp); };
//   }, [dragging, resizing, isPanning, panStart, updateElement, pushHistory]);

//   useEffect(() => {
//     const onKey = (e) => {
//       if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
//       if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveTemplate(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 'd' && selectedId) {
//         e.preventDefault();
//         const el = (pagesRef.current[activePageRef.current] || []).find((e) => e.id === selectedId);
//         if (el) duplicateElement(el);
//       }
//       if (e.key === 'Delete' && selectedId) deleteElement(selectedId);
//       if (e.key === 'Escape') { setSelectedId(null); setEditingId(null); }
//     };
//     window.addEventListener('keydown', onKey);
//     return () => window.removeEventListener('keydown', onKey);
//   }, [undo, redo, saveTemplate, selectedId, duplicateElement, deleteElement]);

//   const selectedElement = elements.find((el) => el.id === selectedId);
//   const highlightedIds = hoveredPlaceholder
//     ? new Set(elements.filter((el) => el.content === hoveredPlaceholder).map((el) => el.id))
//     : new Set();
//   const allPlaceholders = new Set(
//     pages.flat().filter((el) => el.isPlaceholder && isPlaceholderTag(el.content)).map((el) => el.content)
//   );
//   const gridPattern = showGrid
//     ? `url("data:image/svg+xml,%3Csvg width='${gridSize * zoom}' height='${gridSize * zoom}' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M ${gridSize * zoom} 0 L 0 0 0 ${gridSize * zoom}' fill='none' stroke='rgba(56,189,248,0.15)' stroke-width='0.5'/%3E%3C/svg%3E")`
//     : 'none';

//   const groups = [...new Set(SIDEBAR_ITEMS.map((i) => i.group))];
//   const allFontFamilies = [...FONT_FAMILIES, ...customFontsList];

//   // Compute canvas border CSS
//   const getCanvasBorderCSS = () => {
//     if (canvasBorderWidth <= 0) return {};
//     if (canvasBorderType === 'outer') {
//       return { border: `${canvasBorderWidth}px ${canvasBorderStyle} ${canvasBorderColor}` };
//     } else {
//       // Inner border via box-shadow inset
//       return { boxShadow: `inset 0 0 0 ${canvasBorderWidth}px ${canvasBorderColor}` };
//     }
//   };

//   return (
//     <DndProvider backend={HTML5Backend}>
//       <div style={styles.app}>
//         <Toaster position="bottom-right" />

//         {showPreview && (
//           <PreviewModal
//             pages={previewPages || pages}
//             canvasSize={canvasSize}
//             background={background}
//             templateName={templateName}
//             onClose={() => { setShowPreview(false); setPreviewPages(null); }}
//           />
//         )}

//         {showSaveSuccess && (
//           <SaveSuccessModal
//             templateName={templateName}
//             onClose={() => setShowSaveSuccess(false)}
//             onGoGallery={() => { setShowSaveSuccess(false); navigate('/templates'); }}
//             onPreview={() => { setShowSaveSuccess(false); handlePreview(); }}
//           />
//         )}

//         {/* Top Toolbar */}
//         <div style={styles.topToolbar}>
//           <div style={styles.logoSection}>
//             <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
//             <input value={templateName} onChange={(e) => setTemplateName(e.target.value)} style={styles.templateNameInput} />
//           </div>

//           <div style={styles.toolsSection}>
//             <button style={styles.iconBtn} onClick={undo} title="Undo (Ctrl+Z)">↩</button>
//             <button style={styles.iconBtn} onClick={redo} title="Redo (Ctrl+Y)">↪</button>
//             <div style={styles.divider} />
//             <button style={styles.iconBtn} onClick={() => setZoom((z) => Math.max(0.3, z - 0.1))}>−</button>
//             <span style={styles.zoomValue}>{Math.round(zoom * 100)}%</span>
//             <button style={styles.iconBtn} onClick={() => setZoom((z) => Math.min(3, z + 0.1))}>+</button>
//             <button style={styles.iconBtn} onClick={() => { setZoom(0.72); setPan({ x: 0, y: 0 }); }}>⊡</button>
//             <div style={styles.divider} />
//             {/* Grid toggle */}
//             <button
//               style={{ ...styles.iconBtn, background: showGrid ? '#3b82f6' : 'transparent', color: showGrid ? '#fff' : '#94a3b8', borderRadius: 6 }}
//               onClick={() => setShowGrid((v) => !v)} title="Toggle Grid (G)">⊞</button>
//             {/* Snap toggle */}
//             <button
//               style={{ ...styles.iconBtn, background: snapEnabled ? '#3b82f6' : 'transparent', color: snapEnabled ? '#fff' : '#94a3b8', borderRadius: 6 }}
//               onClick={() => setSnapEnabled((v) => !v)} title="Snap to Grid">⊹</button>
//             <div style={styles.divider} />
//             {/* Page counter with add */}
//             <button style={{ ...styles.iconBtn, fontSize: 12, width: 'auto', padding: '0 8px', color: '#94a3b8' }} onClick={addPage} title="Add Page">+ Page</button>
//             <span style={{ color: '#64748b', fontSize: 11, padding: '0 4px' }}>{activePage + 1}/{pages.length}</span>
//             <div style={styles.divider} />
//             {/* VIEW DATA BUTTON — NEW */}
//             <button
//               style={{
//                 ...styles.iconBtn,
//                 width: 'auto',
//                 padding: '0 10px',
//                 fontSize: 11,
//                 fontWeight: 700,
//                 background: viewDataMode ? '#10b981' : '#1e3a5f',
//                 color: viewDataMode ? '#fff' : '#38bdf8',
//                 border: viewDataMode ? 'none' : '1px solid #38bdf8',
//                 borderRadius: 6,
//                 whiteSpace: 'nowrap',
//               }}
//               onClick={handleViewData}
//               title="Toggle dummy data preview on canvas"
//             >
//               {viewDataMode ? '✓ Data ON' : '👁 View Data'}
//             </button>
//           </div>

//           <div style={styles.actionsSection}>
          
//             <button style={styles.actionBtn} onClick={handlePreview}>👁 Preview</button>
//             <button style={styles.actionBtn} onClick={exportHTML}>📄 HTML</button>
//             <button style={styles.actionBtn} onClick={() => window.print()}>🖨️ PDF</button>
//             <button style={{ ...styles.actionBtn, background: '#10b981', fontWeight: 700 }} onClick={saveTemplate}>💾 Save</button>
//           </div>
//         </div>

//         {/* View Data Banner */}
//         {viewDataMode && (
//           <div style={{
//             background: 'linear-gradient(90deg, #064e3b, #065f46)',
//             borderBottom: '1px solid #10b981',
//             padding: '6px 20px',
//             display: 'flex',
//             alignItems: 'center',
//             gap: 10,
//             fontSize: 12,
//             color: '#6ee7b7',
//             flexShrink: 0,
//           }}>
//             <span style={{ fontSize: 14 }}>✅</span>
//             <span><strong style={{ color: '#34d399' }}>Data Preview Mode</strong> — Placeholder boxes show dummy data. Click <strong>"View Data"</strong> again to switch back to layout mode.</span>
//           </div>
//         )}

//         {/* Main Content */}
//         <div style={styles.mainContent}>
//           {/* Left Sidebar */}
//           <div style={styles.leftSidebar}>
//             <div style={styles.sidebarTabs}>
//               {['elements', 'layers', 'themes', 'fonts'].map((tab) => (
//                 <button key={tab}
//                   style={{ ...styles.sidebarTab, background: activeTab === tab ? '#fff' : 'transparent', color: activeTab === tab ? '#3b82f6' : '#64748b' }}
//                   onClick={() => setActiveTab(tab)}>
//                   {tab.charAt(0).toUpperCase() + tab.slice(1)}
//                 </button>
//               ))}
//             </div>
//             <div style={styles.sidebarContent}>
//               {activeTab === 'elements' && (
//                 <div>
//                   {allPlaceholders.size > 0 && (
//                     <div style={styles.onCanvasBanner}>
//                       <span style={{ fontSize: 11, fontWeight: 600, color: '#0e7490' }}>🎯 {allPlaceholders.size} placeholder{allPlaceholders.size > 1 ? 's' : ''} on canvas</span>
//                       <span style={{ fontSize: 10, color: '#64748b' }}>Hover to highlight</span>
//                     </div>
//                   )}
//                   {groups.map((group) => (
//                     <div key={group}>
//                       <div style={styles.sectionTitle}>{group}</div>
//                       <div style={styles.draggableGrid}>
//                         {SIDEBAR_ITEMS.filter((i) => i.group === group).map((item) => (
//                           <DraggableItem key={item.label} item={item}
//                             isOnCanvas={item.placeholder ? allPlaceholders.has(item.placeholder) : false}
//                             onMouseEnter={() => item.placeholder && setHoveredPlaceholder(item.placeholder)}
//                             onMouseLeave={() => setHoveredPlaceholder(null)}
//                           />
//                         ))}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}

//               {activeTab === 'layers' && (
//                 <div>
//                   <div style={styles.layerControls}>
//                     <span>{elements.length} elements · Page {activePage + 1}</span>
//                     <button style={styles.clearBtn} onClick={() => {
//                       if (window.confirm('Clear this page?')) {
//                         const newPages = [...pagesRef.current];
//                         newPages[activePageRef.current] = [];
//                         setPages(newPages); pagesRef.current = newPages;
//                         setSelectedId(null); pushHistory(newPages);
//                       }
//                     }}>Clear Page</button>
//                   </div>
//                   {[...elements].sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0)).map((el) => (
//                     <div key={el.id} style={{
//                       ...styles.layerItem,
//                       background: selectedId === el.id ? '#eff6ff' : highlightedIds.has(el.id) ? '#fef9c3' : 'transparent',
//                       border: selectedId === el.id ? '1px solid #3b82f6' : highlightedIds.has(el.id) ? '1px solid #f59e0b' : '1px solid transparent',
//                     }} onClick={() => setSelectedId(el.id)}>
//                       <span style={styles.layerIcon}>{el.type === 'text' ? 'T' : el.type === 'image' ? '🖼' : '◻'}</span>
//                       <span style={styles.layerName}>{resolveDisplayText(el).slice(0, 20) || el.type}</span>
//                       <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); updateElement(el.id, { visible: !el.visible }); }}>{el.visible !== false ? '👁' : '🙈'}</button>
//                       <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); duplicateElement(el); }}>⧉</button>
//                       <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); deleteElement(el.id); }}>🗑</button>
//                     </div>
//                   ))}
//                 </div>
//               )}

//               {activeTab === 'themes' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Canvas Background</div>
//                   <input type="color" value={background.color} onChange={(e) => setBackground({ ...background, color: e.target.value, image: null })} style={styles.colorPicker} />
//                   <label style={styles.uploadLabel}>
//                     🖼️ Background Image
//                     <input type="file" accept="image/*" hidden onChange={(e) => {
//                       const file = e.target.files[0];
//                       if (file) { const r = new FileReader(); r.onload = (ev) => setBackground({ color: '#ffffff', image: ev.target.result }); r.readAsDataURL(file); }
//                     }} />
//                   </label>
//                   <button style={styles.resetBtn} onClick={() => setBackground({ color: '#ffffff', image: null })}>Reset Background</button>
//                   <div style={styles.sectionTitle}>Theme Presets</div>
//                   {THEMES.map((theme, i) => (
//                     <button key={i} style={styles.themeBtn} onClick={() => setBackground({ color: theme.bg, image: null })}>
//                       <span style={{ width: 20, height: 20, background: theme.bg, borderRadius: 4, border: '1px solid #ddd', display: 'inline-block' }} />
//                       <span style={{ fontSize: 12, color: '#334155' }}>{theme.name}</span>
//                     </button>
//                   ))}
//                 </div>
//               )}

//               {activeTab === 'fonts' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Custom Fonts</div>
//                   <CustomFontUpload onFontAdded={(fn) => setCustomFontsList(prev => [...prev, fn])} />
//                   <div style={styles.sectionTitle}>Available Fonts</div>
//                   <div style={{ maxHeight: 400, overflowY: 'auto' }}>
//                     {allFontFamilies.map((font) => (
//                       <div key={font} style={styles.fontItem}>
//                         <span style={{ fontFamily: font }}>{font}</span>
//                         <button style={styles.fontApplyBtn} onClick={() => {
//                           if (selectedElement && selectedElement.type === 'text') {
//                             updateElementAndSave(selectedId, { fontFamily: font });
//                             toast.success(`Font → ${font}`);
//                           } else { toast.error('Select a text element first'); }
//                         }}>Apply</button>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Page Panel */}
//           <div style={styles.pagePanel}>
//             <div style={{ padding: '8px 6px 4px', fontSize: 10, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Pages</div>
//             <div style={{ flex: 1, overflowY: 'auto', padding: '4px 6px' }}>
//               {pages.map((pg, i) => (
//                 <PageThumbnail key={i} page={pg} pageIndex={i} isActive={activePage === i}
//                   canvasSize={canvasSize} background={background}
//                   onClick={() => { setActivePage(i); activePageRef.current = i; setSelectedId(null); }}
//                   onDelete={deletePage}
//                   onDuplicate={duplicatePage}
//                 />
//               ))}
//             </div>
//             <button onClick={addPage} style={{ margin: '6px', padding: '7px 0', background: '#1e3a5f', border: '1px dashed #3b82f6', borderRadius: 6, color: '#38bdf8', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
//               + Add Page
//             </button>
//           </div>

//           {/* Canvas Area */}
//           <CanvasDropZone
//             onDrop={handleCanvasDrop}
//             onCanvasClick={(e) => {
//               if (e.button === 1 || e.altKey) {
//                 setIsPanning(true);
//                 setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
//                 e.preventDefault();
//               }
//             }}
//             onWheel={onWheel}
//             canvasRectRef={canvasRectRef}
//             style={styles.canvasArea}
//           >
//             <div style={{
//               transform: `translate(${pan.x}px,${pan.y}px)`,
//               width: canvasSize.width * zoom,
//               height: canvasSize.height * zoom,
//               margin: `${canvasMargin}px auto`,
//               backgroundColor: background.image ? 'transparent' : (background.color || '#ffffff'),
//               backgroundImage: background.image ? `url(${background.image})` : gridPattern,
//               backgroundSize: background.image ? 'cover' : 'auto',
//               backgroundPosition: background.image ? 'center' : '0 0',
//               backgroundRepeat: 'no-repeat',
//               boxShadow: canvasBorderType === 'outer' && canvasBorderWidth > 0
//                 ? 'none'
//                 : '0 20px 40px rgba(0,0,0,0.2)',
//               ...getCanvasBorderCSS(),
//               borderRadius: `${canvasBorderRadius}px`,
//               padding: canvasPadding > 0 ? `${canvasPadding * zoom}px` : 0,
//               position: 'relative',
//               flexShrink: 0,
//               boxSizing: 'border-box',
//             }}
//               onMouseDown={(e) => { if (e.target === e.currentTarget) { setSelectedId(null); setEditingId(null); } }}
//             >
//               {elements
//                 .filter((el) => el.visible !== false)
//                 .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                 .map((el) => (
//                   <CanvasElement key={el.id} element={el}
//                     isSelected={selectedId === el.id}
//                     isHighlighted={highlightedIds.has(el.id)}
//                     zoom={zoom}
//                     onSelect={setSelectedId}
//                     onDragStart={onDragStart}
//                     onResizeStart={onResizeStart}
//                     onDoubleClick={(id, content) => { setEditingId(id); setEditContent(resolveDisplayText({ content })); }}
//                     editingId={editingId}
//                     editContent={editContent}
//                     setEditContent={setEditContent}
//                     onEditBlur={() => {
//                       if (editingId) {
//                         const el = elements.find(e => e.id === editingId);
//                         if (el && !el.isPlaceholder) { updateElementAndSave(editingId, { content: editContent }); }
//                         setEditingId(null);
//                       }
//                     }}
//                     viewDataMode={viewDataMode}
//                   />
//                 ))}
//             </div>
//             <div style={styles.canvasInfo}>
//               {canvasSize.width}×{canvasSize.height} · {Math.round(zoom * 100)}% · {elements.length} elements · Page {activePage + 1}/{pages.length}
//               {viewDataMode && <span style={{ marginLeft: 8, color: '#10b981', fontWeight: 700 }}>● DATA MODE</span>}
//               {hoveredPlaceholder && !viewDataMode && (
//                 <span style={{ marginLeft: 8, color: '#f59e0b', fontWeight: 600 }}>● {getPlaceholderDisplay(hoveredPlaceholder)}</span>
//               )}
//             </div>
//           </CanvasDropZone>

//           {/* Right Sidebar */}
//           <div style={styles.rightSidebar}>
//             <div style={styles.sidebarTabs}>
//               {['properties', 'canvas'].map((tab) => (
//                 <button key={tab}
//                   style={{ ...styles.sidebarTab, background: rightPanelTab === tab ? '#fff' : 'transparent', color: rightPanelTab === tab ? '#3b82f6' : '#64748b' }}
//                   onClick={() => setRightPanelTab(tab)}>
//                   {tab.charAt(0).toUpperCase() + tab.slice(1)}
//                 </button>
//               ))}
//             </div>
//             <div style={styles.sidebarContent}>
//               {rightPanelTab === 'properties' && !selectedElement && (
//                 <div style={styles.noSelection}>
//                   <div style={{ fontSize: 48, marginBottom: 16 }}>⊡</div>
//                   <p>Select an element to edit its properties</p>
//                 </div>
//               )}

//               {rightPanelTab === 'properties' && selectedElement && (
//                 <div>
//                   <div style={styles.propertyHeader}>
//                     <span style={styles.propertyType}>{selectedElement.type}{selectedElement.isPlaceholder && isPlaceholderTag(selectedElement.content) && ' · placeholder'}</span>
//                     <div>
//                       <button style={styles.propertyIconBtn} onClick={() => duplicateElement(selectedElement)} title="Duplicate">⧉</button>
//                       <button style={styles.propertyIconBtn} onClick={() => deleteElement(selectedId)} title="Delete">🗑</button>
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Position & Size</div>
//                     <div style={styles.propGrid}>
//                       {[['X', 'x'], ['Y', 'y'], ['W', 'width'], ['H', 'height']].map(([label, key]) => (
//                         <React.Fragment key={key}>
//                           <label>{label}</label>
//                           <input type="number" value={Math.round(selectedElement[key] || 0)} onChange={(e) => updateElementAndSave(selectedId, { [key]: Number(e.target.value) })} style={styles.propertyInput} />
//                         </React.Fragment>
//                       ))}
//                     </div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Rotation: {selectedElement.rotation || 0}°</div>
//                       <input type="range" min="-180" max="180" value={selectedElement.rotation || 0} onChange={(e) => updateElement(selectedId, { rotation: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Opacity: {Math.round((selectedElement.opacity ?? 1) * 100)}%</div>
//                       <input type="range" min="0" max="100" value={(selectedElement.opacity ?? 1) * 100} onChange={(e) => updateElement(selectedId, { opacity: Number(e.target.value) / 100 })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Align</div>
//                     <div style={styles.alignGrid}>
//                       {[['left', 'Left'], ['centerH', 'Center H'], ['right', 'Right'], ['top', 'Top'], ['centerV', 'Center V'], ['bottom', 'Bottom']].map(([type, label]) => (
//                         <button key={type} style={styles.alignBtn} onClick={() => alignElement(selectedId, type)}>{label}</button>
//                       ))}
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Layer Order</div>
//                     <div style={styles.layerOrderGrid}>
//                       <button style={styles.layerOrderBtn} onClick={() => bringToFront(selectedId)}>Bring to Front</button>
//                       <button style={styles.layerOrderBtn} onClick={() => updateElementAndSave(selectedId, { zIndex: (selectedElement.zIndex || 0) + 1 })}>Move Forward</button>
//                       <button style={styles.layerOrderBtn} onClick={() => updateElementAndSave(selectedId, { zIndex: Math.max(0, (selectedElement.zIndex || 0) - 1) })}>Move Backward</button>
//                       <button style={styles.layerOrderBtn} onClick={() => sendToBack(selectedId)}>Send to Back</button>
//                     </div>
//                   </div>

//                   {selectedElement.type === 'text' && (
//                     <>
//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Typography</div>
//                         <div style={styles.propLabel}>Font Family</div>
//                         <select value={selectedElement.fontFamily || 'Arial'} onChange={(e) => updateElementAndSave(selectedId, { fontFamily: e.target.value })} style={styles.propertySelect}>
//                           {allFontFamilies.map((f) => <option key={f} value={f}>{f}</option>)}
//                         </select>
//                         <div style={styles.propGrid}>
//                           <label>Size</label>
//                           <input type="number" value={selectedElement.fontSize || 16} onChange={(e) => updateElementAndSave(selectedId, { fontSize: Number(e.target.value) })} style={styles.propertyInput} />
//                           <label>Weight</label>
//                           <select value={selectedElement.fontWeight || '400'} onChange={(e) => updateElementAndSave(selectedId, { fontWeight: e.target.value })} style={styles.propertySelect}>
//                             {FONT_WEIGHTS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
//                           </select>
//                         </div>
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.fontColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { fontColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Text Align</div>
//                         <div style={styles.alignGrid}>
//                           {TEXT_ALIGNS.map((a) => (
//                             <button key={a.value} style={{ ...styles.alignBtn, background: selectedElement.textAlign === a.value ? '#3b82f6' : '#f1f5f9', color: selectedElement.textAlign === a.value ? '#fff' : '#475569' }} onClick={() => updateElementAndSave(selectedId, { textAlign: a.value })}>
//                               {a.icon} {a.label}
//                             </button>
//                           ))}
//                         </div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Line Height: {selectedElement.lineHeight || 1.4}</div>
//                           <input type="range" min="0.8" max="2.5" step="0.1" value={selectedElement.lineHeight || 1.4} onChange={(e) => updateElement(selectedId, { lineHeight: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Letter Spacing: {selectedElement.letterSpacing || 0}px</div>
//                           <input type="range" min="-2" max="5" step="0.5" value={selectedElement.letterSpacing || 0} onChange={(e) => updateElement(selectedId, { letterSpacing: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Background & Padding</div>
//                         <div style={styles.propLabel}>Background Color</div>
//                         <input type="color" value={selectedElement.backgroundColor || '#ffffff'} onChange={(e) => updateElementAndSave(selectedId, { backgroundColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Padding</div>
//                         <div style={styles.propGrid}>
//                           {[['Top', 'paddingTop'], ['Right', 'paddingRight'], ['Bottom', 'paddingBottom'], ['Left', 'paddingLeft']].map(([label, key]) => (
//                             <React.Fragment key={key}>
//                               <label>{label}</label>
//                               <input type="number" value={selectedElement[key] || 0} onChange={(e) => updateElementAndSave(selectedId, { [key]: Number(e.target.value) })} style={styles.propertyInput} />
//                             </React.Fragment>
//                           ))}
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Border</div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Width: {selectedElement.borderWidth || 0}px</div>
//                           <input type="range" min="0" max="10" value={selectedElement.borderWidth || 0} onChange={(e) => updateElement(selectedId, { borderWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                         {selectedElement.borderWidth > 0 && (
//                           <>
//                             <div style={styles.propLabel}>Color</div>
//                             <input type="color" value={selectedElement.borderColor || '#cccccc'} onChange={(e) => updateElementAndSave(selectedId, { borderColor: e.target.value })} style={styles.colorPickerSmall} />
//                             <div style={styles.propLabel}>Style</div>
//                             <select value={selectedElement.borderStyle || 'solid'} onChange={(e) => updateElementAndSave(selectedId, { borderStyle: e.target.value })} style={styles.propertySelect}>
//                               {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                             </select>
//                           </>
//                         )}
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Radius: {selectedElement.borderRadius || 0}px</div>
//                           <input type="range" min="0" max="50" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Content</div>
//                         <textarea
//                           value={selectedElement.isPlaceholder ? getPlaceholderDisplay(selectedElement.content) : (selectedElement.content || '')}
//                           onChange={(e) => { if (!selectedElement.isPlaceholder) updateElement(selectedId, { content: e.target.value }); }}
//                           onBlur={() => pushHistory(pagesRef.current)}
//                           rows={4} style={styles.textarea}
//                           disabled={selectedElement.isPlaceholder}
//                           placeholder={selectedElement.isPlaceholder ? "Placeholder — filled from resume data" : "Enter text..."}
//                         />
//                         <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginTop: 8 }}>
//                           <input type="checkbox" checked={selectedElement.isPlaceholder || false} onChange={(e) => updateElementAndSave(selectedId, { isPlaceholder: e.target.checked })} />
//                           Is Placeholder (filled from resume data)
//                         </label>
//                       </div>
//                     </>
//                   )}

//                   {selectedElement.type === 'shape' && (
//                     <div style={styles.propSection}>
//                       <div style={styles.propSectionTitle}>Fill & Stroke</div>
//                       <div style={styles.propLabel}>Fill Color</div>
//                       <input type="color" value={selectedElement.fillColor || '#3b82f6'} onChange={(e) => updateElementAndSave(selectedId, { fillColor: e.target.value })} style={styles.colorPickerSmall} />
//                       <div style={styles.propLabel}>Stroke Color</div>
//                       <input type="color" value={selectedElement.strokeColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { strokeColor: e.target.value })} style={styles.colorPickerSmall} />
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Stroke Width: {selectedElement.strokeWidth || 0}px</div>
//                         <input type="range" min="0" max="10" value={selectedElement.strokeWidth || 0} onChange={(e) => updateElement(selectedId, { strokeWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Border Radius: {selectedElement.borderRadius || 0}px</div>
//                         <input type="range" min="0" max="200" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                     </div>
//                   )}

//                   {selectedElement.type === 'line' && (
//                     <div style={styles.propSection}>
//                       <div style={styles.propSectionTitle}>Line</div>
//                       <div style={styles.propLabel}>Color</div>
//                       <input type="color" value={selectedElement.strokeColor || '#cbd5e1'} onChange={(e) => updateElementAndSave(selectedId, { strokeColor: e.target.value })} style={styles.colorPickerSmall} />
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Thickness: {selectedElement.strokeWidth || 2}px</div>
//                         <input type="range" min="1" max="10" value={selectedElement.strokeWidth || 2} onChange={(e) => updateElement(selectedId, { strokeWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                     </div>
//                   )}

//                   {selectedElement.type === 'image' && (
//                     <div style={styles.propSection}>
//                       <div style={styles.propSectionTitle}>Image</div>
//                       <label style={{ ...styles.uploadLabel, marginBottom: 12 }}>
//                         📁 Choose File
//                         <input type="file" accept="image/*" hidden onChange={(e) => {
//                           const file = e.target.files[0];
//                           if (file) { const r = new FileReader(); r.onload = (ev) => updateElementAndSave(selectedId, { imageSrc: ev.target.result }); r.readAsDataURL(file); }
//                         }} />
//                       </label>
//                       <div style={styles.propLabel}>Object Fit</div>
//                       <select value={selectedElement.objectFit || 'contain'} onChange={(e) => updateElementAndSave(selectedId, { objectFit: e.target.value })} style={styles.propertySelect}>
//                         <option value="contain">Contain</option>
//                         <option value="cover">Cover</option>
//                         <option value="fill">Fill</option>
//                       </select>
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Border Radius: {selectedElement.borderRadius || 0}px</div>
//                         <input type="range" min="0" max="200" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                     </div>
//                   )}
//                 </div>
//               )}

//               {/* Canvas Settings Tab */}
//               {rightPanelTab === 'canvas' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Page Size</div>
//                   <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 8, marginBottom: 16 }}>
//                     {Object.keys(PAGE_SIZES).map((key) => (
//                       <button key={key} style={{ padding: '8px', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 500, background: canvasSize.width === PAGE_SIZES[key].width ? '#3b82f6' : '#f1f5f9', color: canvasSize.width === PAGE_SIZES[key].width ? '#fff' : '#475569' }} onClick={() => setCanvasSize(PAGE_SIZES[key])}>
//                         {PAGE_SIZES[key].label}
//                       </button>
//                     ))}
//                   </div>
//                   <div style={styles.propGrid}>
//                     <label>Width</label>
//                     <input type="number" value={canvasSize.width} onChange={(e) => setCanvasSize((s) => ({ ...s, width: Number(e.target.value) }))} style={styles.propertyInput} />
//                     <label>Height</label>
//                     <input type="number" value={canvasSize.height} onChange={(e) => setCanvasSize((s) => ({ ...s, height: Number(e.target.value) }))} style={styles.propertyInput} />
//                   </div>

//                   {/* Canvas Border — Inner / Outer */}
//                   <div style={styles.sectionTitle}>Canvas Border</div>
//                   <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
//                     {['outer', 'inner'].map((t) => (
//                       <button key={t} onClick={() => setCanvasBorderType(t)} style={{
//                         flex: 1, padding: '7px', border: '1px solid #e2e8f0', borderRadius: 6,
//                         background: canvasBorderType === t ? '#3b82f6' : '#f8fafc',
//                         color: canvasBorderType === t ? '#fff' : '#475569',
//                         cursor: 'pointer', fontSize: 12, fontWeight: 600, textTransform: 'capitalize'
//                       }}>
//                         {t === 'outer' ? '⬜ Outer' : '▣ Inner'}
//                       </button>
//                     ))}
//                   </div>
//                   <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 10 }}>
//                     {canvasBorderType === 'outer' ? 'Border outside canvas (adds to total size)' : 'Border inside canvas (box-shadow inset, no size change)'}
//                   </div>
//                   <div style={styles.propGrid}>
//                     <label>Width (px)</label>
//                     <input type="number" min="0" max="30" value={canvasBorderWidth} onChange={(e) => setCanvasBorderWidth(Number(e.target.value))} style={styles.propertyInput} />
//                   </div>
//                   {canvasBorderWidth > 0 && (
//                     <>
//                       <div style={styles.propLabel}>Border Color</div>
//                       <input type="color" value={canvasBorderColor} onChange={(e) => setCanvasBorderColor(e.target.value)} style={styles.colorPickerSmall} />
//                       <div style={styles.propLabel}>Border Style</div>
//                       <select value={canvasBorderStyle} onChange={(e) => setCanvasBorderStyle(e.target.value)} style={styles.propertySelect}>
//                         {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                       </select>
//                       <div style={styles.propGrid}>
//                         <label>Radius (px)</label>
//                         <input type="number" min="0" max="100" value={canvasBorderRadius} onChange={(e) => setCanvasBorderRadius(Number(e.target.value))} style={styles.propertyInput} />
//                       </div>
//                     </>
//                   )}
//                   {/* Padding & Margin */}
//                   <div style={styles.sectionTitle}>Canvas Spacing</div>
//                   <div style={styles.propGrid}>
//                     <label>Inner Padding</label>
//                     <input type="number" min="0" max="100" value={canvasPadding} onChange={(e) => setCanvasPadding(Number(e.target.value))} style={styles.propertyInput} />
//                     <label>Outer Margin</label>
//                     <input type="number" min="0" max="200" value={canvasMargin} onChange={(e) => setCanvasMargin(Number(e.target.value))} style={styles.propertyInput} />
//                   </div>
//                   <div style={{ fontSize: 10, color: '#94a3b8', marginBottom: 16 }}>
//                     Inner Padding: space inside canvas. Outer Margin: space around canvas in workspace.
//                   </div>
//                   <button style={{ ...styles.resetBtn, background: '#fee2e2', color: '#ef4444', marginBottom: 16 }} onClick={() => { setCanvasBorderWidth(0); setCanvasBorderColor('#cccccc'); setCanvasBorderStyle('solid'); setCanvasBorderRadius(0); setCanvasPadding(0); setCanvasMargin(40); }}>
//                     Reset Canvas Border & Spacing
//                   </button>

//                   {/* Pages management */}
//                   <div style={styles.sectionTitle}>Pages ({pages.length})</div>
//                   <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
//                     {pages.map((_, i) => (
//                       <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: activePage === i ? '#eff6ff' : '#f8fafc', borderRadius: 8, border: activePage === i ? '1px solid #3b82f6' : '1px solid #e2e8f0', cursor: 'pointer' }} onClick={() => { setActivePage(i); activePageRef.current = i; setSelectedId(null); }}>
//                         <span style={{ fontSize: 13 }}>📄</span>
//                         <span style={{ flex: 1, fontSize: 12, color: activePage === i ? '#1d4ed8' : '#334155', fontWeight: activePage === i ? 600 : 400 }}>Page {i + 1} · {pages[i].length} elements</span>
//                         <button onClick={(e) => { e.stopPropagation(); duplicatePage(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: '#64748b' }} title="Duplicate">⧉</button>
//                         <button onClick={(e) => { e.stopPropagation(); deletePage(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, color: '#ef4444' }} title="Delete">🗑</button>
//                       </div>
//                     ))}
//                     <button onClick={addPage} style={{ padding: '8px', background: '#f0f9ff', border: '1px dashed #3b82f6', borderRadius: 8, color: '#3b82f6', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>+ Add New Page</button>
//                   </div>

//                   <div style={styles.sectionTitle}>Grid Settings</div>
//                   <div style={styles.propGrid}>
//                     <label>Grid Size</label>
//                     <input type="number" value={gridSize} onChange={(e) => setGridSize(Number(e.target.value))} style={styles.propertyInput} />
//                   </div>
//                   <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10, fontSize: 13 }}>
//                     <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} /> Show Grid
//                   </label>
//                   <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16, fontSize: 13 }}>
//                     <input type="checkbox" checked={snapEnabled} onChange={(e) => setSnapEnabled(e.target.checked)} /> Snap to Grid
//                   </label>

//                   <div style={styles.sectionTitle}>Export</div>
//                   <button style={styles.exportBtn} onClick={exportHTML}>📄 Export as HTML</button>
//                   <button style={styles.exportBtn} onClick={() => window.print()}>🖨️ Print / PDF</button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         <style>{`
//           @media print {
//             .no-print { display: none !important; }
//             body { margin: 0; background: white; }
//           }
//           textarea::-webkit-scrollbar { display: none; }
//           textarea { scrollbar-width: none; overflow: hidden !important; }
//         `}</style>
//       </div>
//     </DndProvider>
//   );
// }

// const styles = {
//   app: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif' },
//   topToolbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 12px', height: 52, background: '#1e293b', borderBottom: '1px solid #334155', flexShrink: 0, gap: 8 },
//   logoSection: { display: 'flex', alignItems: 'center', gap: 10, minWidth: 160 },
//   logo: { fontSize: 28, cursor: 'pointer', color: '#38bdf8' },
//   templateNameInput: { background: 'transparent', border: 'none', color: '#f1f5f9', fontSize: 13, fontWeight: 500, outline: 'none', width: 160 },
//   toolsSection: { display: 'flex', alignItems: 'center', gap: 3, background: '#0f172a', padding: '4px 8px', borderRadius: 8, flex: 1, justifyContent: 'center', flexWrap: 'wrap' },
//   actionsSection: { display: 'flex', gap: 6, minWidth: 200, justifyContent: 'flex-end' },
//   iconBtn: { minWidth: 28, height: 28, borderRadius: 6, border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 4px' },
//   actionBtn: { padding: '5px 10px', borderRadius: 6, border: 'none', background: '#334155', color: '#f1f5f9', cursor: 'pointer', fontSize: 12, fontWeight: 500 },
//   divider: { width: 1, height: 22, background: '#334155', margin: '0 3px', flexShrink: 0 },
//   zoomValue: { color: '#94a3b8', fontSize: 12, minWidth: 38, textAlign: 'center' },
//   mainContent: { display: 'flex', flex: 1, overflow: 'hidden' },
//   leftSidebar: { width: 240, background: '#f8fafc', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0 },
//   pagePanel: { width: 96, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' },
//   rightSidebar: { width: 290, background: '#ffffff', borderLeft: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto' },
//   sidebarTabs: { display: 'flex', borderBottom: '1px solid #e2e8f0', padding: '0 4px' },
//   sidebarTab: { flex: 1, padding: '10px 4px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 11, fontWeight: 500, borderRadius: '8px 8px 0 0' },
//   sidebarContent: { flex: 1, overflowY: 'auto', padding: 14 },
//   sectionTitle: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '14px 0 8px', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' },
//   draggableGrid: { display: 'grid', gridTemplateColumns: '1fr', gap: 4, marginBottom: 6 },
//   canvasArea: { flex: 1, background: '#cbd5e1', overflow: 'auto', position: 'relative', cursor: 'default' },
//   canvasInfo: { position: 'fixed', bottom: 12, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.65)', color: '#fff', padding: '4px 14px', borderRadius: 20, fontSize: 11, pointerEvents: 'none', zIndex: 100 },
//   onCanvasBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 10px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 8, marginBottom: 10 },
//   layerControls: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, fontSize: 12, color: '#64748b' },
//   clearBtn: { padding: '4px 8px', background: '#fee2e2', border: 'none', borderRadius: 4, color: '#ef4444', cursor: 'pointer', fontSize: 10 },
//   layerItem: { display: 'flex', alignItems: 'center', gap: 6, padding: '7px', borderRadius: 6, marginBottom: 4, cursor: 'pointer', transition: 'all 0.15s' },
//   layerIcon: { fontSize: 13, width: 22 },
//   layerName: { flex: 1, fontSize: 11, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
//   layerBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 13, opacity: 0.6, padding: '2px 3px' },
//   propertyHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14, paddingBottom: 10, borderBottom: '1px solid #e2e8f0' },
//   propertyType: { fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' },
//   propertyIconBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 15, padding: '3px' },
//   propertyInput: { width: '100%', padding: '5px 7px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, boxSizing: 'border-box' },
//   propertySelect: { width: '100%', padding: '5px 7px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, background: '#fff', marginBottom: 8 },
//   rangeInput: { width: '100%', margin: '4px 0 10px' },
//   colorPicker: { width: '100%', height: 36, border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', marginBottom: 10 },
//   colorPickerSmall: { width: '100%', height: 30, border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', marginBottom: 10 },
//   alignGrid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4, marginBottom: 10 },
//   alignBtn: { padding: '5px', border: '1px solid #e2e8f0', borderRadius: 4, background: '#f8fafc', cursor: 'pointer', fontSize: 10 },
//   layerOrderGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginBottom: 10 },
//   layerOrderBtn: { padding: '5px', border: '1px solid #e2e8f0', borderRadius: 4, background: '#f8fafc', cursor: 'pointer', fontSize: 10 },
//   exportBtn: { width: '100%', padding: '10px', marginBottom: 8, background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 12 },
//   uploadLabel: { display: 'block', padding: '9px', background: '#eff6ff', border: '1px dashed #3b82f6', borderRadius: 8, textAlign: 'center', cursor: 'pointer', fontSize: 12, color: '#3b82f6', marginBottom: 8 },
//   resetBtn: { width: '100%', padding: '7px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 11, marginBottom: 12 },
//   themeBtn: { display: 'flex', alignItems: 'center', gap: 10, padding: '9px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', width: '100%', marginBottom: 6 },
//   noSelection: { textAlign: 'center', padding: 60, color: '#94a3b8' },
//   propSection: { marginBottom: 18 },
//   propSectionTitle: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '0 0 8px', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' },
//   propGrid: { display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '7px 10px', alignItems: 'center', marginBottom: 10, fontSize: 12, color: '#475569' },
//   propLabel: { fontSize: 11, color: '#64748b', marginBottom: 2 },
//   textarea: { width: '100%', padding: '7px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, resize: 'vertical', fontFamily: 'monospace', boxSizing: 'border-box' },
//   customFontSection: { marginBottom: 14 },
//   customFontLabel: { display: 'block', padding: '8px', background: '#f0f9ff', border: '1px dashed #3b82f6', borderRadius: 8, textAlign: 'center', cursor: 'pointer', fontSize: 12, color: '#3b82f6', marginBottom: 8 },
//   customFontList: { display: 'flex', flexWrap: 'wrap', gap: 4 },
//   customFontBadge: { padding: '2px 6px', background: '#e2e8f0', borderRadius: 4, fontSize: 10, color: '#475569' },
//   fontItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #e2e8f0' },
//   fontApplyBtn: { padding: '2px 8px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 10 },
// };

// export default TemplateBuilder;











// // components/TemplateBuilder.jsx
// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import { useNavigate } from 'react-router-dom';
// import { DndProvider, useDrag, useDrop } from 'react-dnd';
// import { HTML5Backend } from 'react-dnd-html5-backend';
// import toast, { Toaster } from 'react-hot-toast';

// const API_URL = 'http://localhost:8000';

// // ─── Placeholder helpers ──────────────────────────────────────────────────────
// const PLACEHOLDER_DISPLAY_MAP = {
//   '{{name}}': 'Name',
//   '{{title}}': 'Title',
//   '{{contact}}': 'Contact',
//   '{{professional_summary}}': 'Professional Summary',
//   '{{skills}}': 'Skills',
//   '{{experience}}': 'Experience',
//   '{{education}}': 'Education',
//   '{{projects}}': 'Projects',
//   '{{certifications}}': 'Certifications',
//   '{{languages}}': 'Languages',
//   '{{content}}': 'Content',
//   '{{section}}': 'Section',
//   '{{preamble}}': 'Header',
// };

// const isPlaceholderTag = (s) =>
//   typeof s === 'string' && s.startsWith('{{') && s.endsWith('}}');

// const getPlaceholderDisplay = (content) => {
//   if (!content || typeof content !== 'string') return content;
//   if (isPlaceholderTag(content)) {
//     return PLACEHOLDER_DISPLAY_MAP[content] || content.slice(2, -2).replace(/_/g, ' ');
//   }
//   return content;
// };

// function resolveDisplayText(el) {
//   const raw = el.content || '';
//   if (el.isPlaceholder && isPlaceholderTag(raw)) {
//     return getPlaceholderDisplay(raw);
//   }
//   if (raw && !isPlaceholderTag(raw)) return raw;
//   return getPlaceholderDisplay(raw) || '';
// }

// // ─── Constants ────────────────────────────────────────────────────────────────
// const FONT_FAMILIES = [
//   'Arial', 'Georgia', 'Times New Roman', 'Helvetica', 'Verdana',
//   'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins',
//   'Playfair Display', 'Merriweather', 'Courier New', 'Inter',
//   'Comic Neue', 'Nunito', 'Raleway', 'Oswald', 'Roboto Mono',
// ];

// const FONT_WEIGHTS = [
//   { value: '100', label: 'Thin (100)' }, { value: '200', label: 'Extra Light (200)' },
//   { value: '300', label: 'Light (300)' }, { value: '400', label: 'Regular (400)' },
//   { value: '500', label: 'Medium (500)' }, { value: '600', label: 'Semi Bold (600)' },
//   { value: '700', label: 'Bold (700)' }, { value: '800', label: 'Extra Bold (800)' },
//   { value: '900', label: 'Black (900)' },
// ];

// const TEXT_ALIGNS = [
//   { value: 'left', label: 'Left', icon: '⬅️' },
//   { value: 'center', label: 'Center', icon: '↔️' },
//   { value: 'right', label: 'Right', icon: '➡️' },
//   { value: 'justify', label: 'Justify', icon: '⬍' },
// ];

// const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset'];

// const PAGE_SIZES = {
//   A4: { width: 794, height: 1123, label: 'A4' },
//   Letter: { width: 816, height: 1056, label: 'Letter' },
//   Legal: { width: 816, height: 1404, label: 'Legal' },
//   Square: { width: 800, height: 800, label: 'Square' },
//   Social: { width: 1080, height: 1080, label: 'Social (1:1)' },
//   Banner: { width: 1200, height: 628, label: 'Banner (1.91:1)' },
// };

// const THEMES = [
//   { name: 'Classic White', bg: '#ffffff', textColor: '#1e293b' },
//   { name: 'Dark Professional', bg: '#1e293b', textColor: '#f1f5f9' },
//   { name: 'Elegant Ivory', bg: '#fef3c7', textColor: '#78350f' },
//   { name: 'Modern Teal', bg: '#f0fdfa', textColor: '#134e4a' },
//   { name: 'Executive Blue', bg: '#0f172a', textColor: '#f8fafc' },
//   { name: 'Soft Pink', bg: '#fdf2f8', textColor: '#831843' },
//   { name: 'Minimal Gray', bg: '#f8fafc', textColor: '#0f172a' },
//   { name: 'Bold Dark', bg: '#000000', textColor: '#ffffff' },
// ];

// // Sidebar items with enhanced design tools
// const SIDEBAR_ITEMS = [
//   { group: 'Resume Fields', type: 'text', label: 'Name', placeholder: '{{name}}', defaultProps: { content: '{{name}}', isPlaceholder: true, fontSize: 16, fontWeight: '700', fontFamily: 'Georgia', fontColor: '#000000', width: 300, height: 48 } },
//   { group: 'Resume Fields', type: 'text', label: 'Title', placeholder: '{{title}}', defaultProps: { content: '{{title}}', isPlaceholder: true, fontSize: 16, fontWeight: '500', fontFamily: 'Arial', fontColor: '#000000', width: 300, height: 36 } },
//   { group: 'Resume Fields', type: 'text', label: 'Contact', placeholder: '{{contact}}', defaultProps: { content: '{{contact}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 30 } },
//   { group: 'Resume Fields', type: 'text', label: 'Summary', placeholder: '{{professional_summary}}', defaultProps: { content: '{{professional_summary}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 100 } },
//   { group: 'Resume Fields', type: 'text', label: 'Skills', placeholder: '{{skills}}', defaultProps: { content: '{{skills}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 300, height: 80 } },
//   { group: 'Resume Fields', type: 'text', label: 'Experience', placeholder: '{{experience}}', defaultProps: { content: '{{experience}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 450, height: 200 } },
//   { group: 'Resume Fields', type: 'text', label: 'Education', placeholder: '{{education}}', defaultProps: { content: '{{education}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 100 } },
//   { group: 'Resume Fields', type: 'text', label: 'Projects', placeholder: '{{projects}}', defaultProps: { content: '{{projects}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 400, height: 150 } },
//   { group: 'Resume Fields', type: 'text', label: 'Certifications', placeholder: '{{certifications}}', defaultProps: { content: '{{certifications}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 300, height: 80 } },
//   { group: 'Resume Fields', type: 'text', label: 'Languages', placeholder: '{{languages}}', defaultProps: { content: '{{languages}}', isPlaceholder: true, fontSize: 16, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 200, height: 60 } },
  
//   { group: 'Text Elements', type: 'text', label: 'Heading 1', placeholder: null, defaultProps: { content: 'Heading 1', fontSize: 32, fontWeight: '700', fontFamily: 'Georgia', fontColor: '#000000', width: 300, height: 50 } },
//   { group: 'Text Elements', type: 'text', label: 'Heading 2', placeholder: null, defaultProps: { content: 'Heading 2', fontSize: 24, fontWeight: '600', fontFamily: 'Georgia', fontColor: '#000000', width: 280, height: 42 } },
//   { group: 'Text Elements', type: 'text', label: 'Heading 3', placeholder: null, defaultProps: { content: 'Heading 3', fontSize: 20, fontWeight: '600', fontFamily: 'Arial', fontColor: '#000000', width: 260, height: 36 } },
//   { group: 'Text Elements', type: 'text', label: 'Subheading', placeholder: null, defaultProps: { content: 'Subheading', fontSize: 16, fontWeight: '500', fontFamily: 'Arial', fontColor: '#000000', width: 250, height: 32 } },
//   { group: 'Text Elements', type: 'text', label: 'Body Text', placeholder: null, defaultProps: { content: 'Lorem ipsum dolor sit amet...', fontSize: 14, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 350, height: 100 } },
//   { group: 'Text Elements', type: 'text', label: 'Small Text', placeholder: null, defaultProps: { content: 'Small caption text', fontSize: 11, fontWeight: '400', fontFamily: 'Arial', fontColor: '#000000', width: 200, height: 28 } },
  
//   { group: 'Shapes', type: 'shape', label: 'Rectangle', placeholder: null, defaultProps: { fillColor: '#3b82f6', width: 150, height: 100, borderRadius: 0 } },
//   { group: 'Shapes', type: 'shape', label: 'Rounded Rect', placeholder: null, defaultProps: { fillColor: '#10b981', width: 150, height: 100, borderRadius: 12 } },
//   { group: 'Shapes', type: 'shape', label: 'Circle', placeholder: null, defaultProps: { fillColor: '#ef4444', width: 100, height: 100, borderRadius: 50 } },
//   { group: 'Shapes', type: 'shape', label: 'Square', placeholder: null, defaultProps: { fillColor: '#f59e0b', width: 100, height: 100, borderRadius: 0 } },
  
//   { group: 'Lines & Borders', type: 'line', label: 'Horizontal Line', placeholder: null, defaultProps: { strokeColor: '#cbd5e1', strokeWidth: 2, width: 300, height: 2 } },
//   { group: 'Lines & Borders', type: 'line', label: 'Vertical Line', placeholder: null, defaultProps: { strokeColor: '#cbd5e1', strokeWidth: 2, width: 2, height: 150 } },
//   { group: 'Lines & Borders', type: 'line', label: 'Dashed Line', placeholder: null, defaultProps: { strokeColor: '#64748b', strokeWidth: 2, width: 300, height: 2, borderStyle: 'dashed' } },
  
//   { group: 'Media', type: 'image', label: 'Image', placeholder: null, defaultProps: { width: 150, height: 150, objectFit: 'contain' } },
//   { group: 'Media', type: 'image', label: 'Profile Photo', placeholder: null, defaultProps: { width: 120, height: 120, borderRadius: 60, objectFit: 'cover' } },
// ];

// // ─── Preview Modal ────────────────────────────────────────────────────────────
// function PreviewModal({ pages, canvasSize, background, templateName, onClose }) {
//   const renderEl = (el) => {
//     if (el.visible === false) return null;
//     const base = {
//       position: 'absolute',
//       left: el.x,
//       top: el.y,
//       width: el.width,
//       height: el.height,
//       transform: `rotate(${el.rotation || 0}deg)`,
//       opacity: el.opacity ?? 1,
//       zIndex: el.zIndex || 0,
//       boxSizing: 'border-box',
//     };

//     if (el.type === 'text') {
//       const text = resolveDisplayText(el);
//       if (!text) return null;

//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             fontFamily: el.fontFamily || 'Arial, sans-serif',
//             fontSize: `${el.fontSize || 16}px`,
//             fontWeight: el.fontWeight || '400',
//             color: el.fontColor || '#000000',
//             textAlign: el.textAlign || 'left',
//             lineHeight: el.lineHeight || 1.5,
//             letterSpacing: `${el.letterSpacing || 0}px`,
//             backgroundColor: 'transparent',
//             border: 'none',
//             borderRadius: el.borderRadius || 0,
//             padding: `${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px`,
//             whiteSpace: 'pre-wrap',
//             wordBreak: 'break-word',
//             overflow: 'hidden',
//           }}
//         >
//           {text}
//         </div>
//       );
//     }

//     if (el.type === 'shape') {
//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             backgroundColor: el.fillColor || '#3b82f6',
//             borderRadius: el.borderRadius || 0,
//             border: el.strokeWidth
//               ? `${el.strokeWidth}px ${el.borderStyle || 'solid'} ${el.strokeColor || '#000'}`
//               : 'none',
//             boxShadow: el.shadowX || el.shadowY
//               ? `${el.shadowX || 0}px ${el.shadowY || 0}px ${el.shadowBlur || 0}px ${el.shadowColor || 'rgba(0,0,0,0.2)'}`
//               : 'none',
//           }}
//         />
//       );
//     }

//     if (el.type === 'line') {
//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             backgroundColor: el.strokeColor || '#cbd5e1',
//             borderRadius: el.borderRadius || 0,
//           }}
//         />
//       );
//     }

//     if (el.type === 'image' && el.imageSrc) {
//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             overflow: 'hidden',
//             borderRadius: el.borderRadius || 0,
//             backgroundColor: el.backgroundColor || 'transparent',
//           }}
//         >
//           <img
//             src={el.imageSrc}
//             alt=""
//             style={{
//               width: '100%',
//               height: '100%',
//               objectFit: el.objectFit || 'contain',
//             }}
//           />
//         </div>
//       );
//     }

//     return null;
//   };

//   return (
//     <div style={previewStyles.overlay} onClick={onClose}>
//       <div style={previewStyles.modal} onClick={(e) => e.stopPropagation()}>
//         <div style={previewStyles.header}>
//           <span style={{ fontSize: 20 }}>👁</span>
//           <div style={{ flex: 1, marginLeft: 12 }}>
//             <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 15 }}>
//               {templateName} — Preview
//             </div>
//             <div style={{ color: '#64748b', fontSize: 11 }}>Template layout preview</div>
//           </div>
//           <button onClick={onClose} style={previewStyles.closeBtn}>
//             Close
//           </button>
//         </div>
//         <div style={previewStyles.scrollArea}>
//           {pages.map((pageElements, pi) => (
//             <div
//               key={pi}
//               style={{
//                 width: canvasSize.width,
//                 minHeight: canvasSize.height,
//                 backgroundColor: background.image ? 'transparent' : (background.color || '#ffffff'),
//                 backgroundImage: background.image ? `url(${background.image})` : 'none',
//                 backgroundSize: 'cover',
//                 backgroundPosition: 'center',
//                 position: 'relative',
//                 margin: '0 auto 32px',
//                 boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
//                 overflow: 'hidden',
//               }}
//             >
//               {[...pageElements]
//                 .filter((el) => el.visible !== false)
//                 .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                 .map((el) => renderEl(el))}
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }

// const previewStyles = {
//   overlay: {
//     position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)',
//     zIndex: 99999, display: 'flex', alignItems: 'center',
//     justifyContent: 'center', padding: 24,
//   },
//   modal: {
//     background: '#0f172a', borderRadius: 16, border: '1px solid #1e3a5f',
//     width: '90vw', maxWidth: 900, maxHeight: '92vh',
//     display: 'flex', flexDirection: 'column', overflow: 'hidden',
//   },
//   header: {
//     display: 'flex', alignItems: 'center', padding: '14px 20px',
//     borderBottom: '1px solid #1e293b', flexShrink: 0,
//   },
//   scrollArea: { flex: 1, overflowY: 'auto', background: '#e2e8f0', padding: '40px 24px' },
//   closeBtn: {
//     padding: '6px 14px', background: '#334155', color: '#f1f5f9',
//     border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12,
//   },
// };

// // ─── Save Success Modal ───────────────────────────────────────────────────────
// function SaveSuccessModal({ templateName, onClose, onGoGallery, onPreview }) {
//   return (
//     <div style={{
//       position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
//       zIndex: 99998, display: 'flex', alignItems: 'center', justifyContent: 'center',
//     }}>
//       <div style={{
//         background: '#1e293b', borderRadius: 20, padding: 40, maxWidth: 440,
//         width: '90%', border: '1px solid #334155', textAlign: 'center',
//       }}>
//         <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
//         <h2 style={{ color: '#f1f5f9', margin: '0 0 8px', fontSize: 22 }}>Template Saved!</h2>
//         <p style={{ color: '#94a3b8', marginBottom: 28, fontSize: 14 }}>
//           <strong style={{ color: '#38bdf8' }}>{templateName}</strong> has been saved.
//         </p>
//         <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
//           <button onClick={onPreview} style={{ padding: '12px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
//             Preview
//           </button>
//           <button onClick={onGoGallery} style={{ padding: '12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 }}>
//             Go to Gallery
//           </button>
//           <button onClick={onClose} style={{ padding: '10px', background: 'transparent', color: '#64748b', border: '1px solid #334155', borderRadius: 10, cursor: 'pointer', fontSize: 13 }}>
//             Continue Editing
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Custom Font Upload Component ────────────────────────────────────────────
// function CustomFontUpload({ onFontAdded }) {
//   const [customFonts, setCustomFonts] = useState([]);

//   const handleFontUpload = (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     if (!file.name.match(/\.(ttf|otf|woff|woff2)$/i)) {
//       toast.error('Please upload a valid font file (TTF, OTF, WOFF, WOFF2)');
//       return;
//     }

//     const reader = new FileReader();
//     reader.onload = (event) => {
//       const fontName = file.name.replace(/\.[^/.]+$/, '');
//       const fontData = {
//         name: fontName,
//         src: event.target.result,
//         format: file.name.split('.').pop(),
//       };
//       setCustomFonts([...customFonts, fontData]);
//       onFontAdded(fontName);
//       toast.success(`Font "${fontName}" added!`);
//     };
//     reader.readAsDataURL(file);
//   };

//   return (
//     <div style={styles.customFontSection}>
//       <label style={styles.customFontLabel}>
//         📁 Upload Custom Font
//         <input
//           type="file"
//           accept=".ttf,.otf,.woff,.woff2"
//           hidden
//           onChange={handleFontUpload}
//         />
//       </label>
//       {customFonts.length > 0 && (
//         <div style={styles.customFontList}>
//           <div style={{ fontSize: 11, color: '#64748b', marginBottom: 4 }}>Custom Fonts:</div>
//           {customFonts.map((font, i) => (
//             <span key={i} style={styles.customFontBadge}>{font.name}</span>
//           ))}
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── Draggable Sidebar Item ───────────────────────────────────────────────────
// function DraggableItem({ item, isOnCanvas, onMouseEnter, onMouseLeave }) {
//   const [{ isDragging }, drag] = useDrag(() => ({
//     type: 'SIDEBAR_ELEMENT',
//     item: { type: item.type, defaultProps: item.defaultProps, label: item.label },
//     collect: (m) => ({ isDragging: !!m.isDragging() }),
//   }), [item]);

//   return (
//     <div
//       ref={drag}
//       onMouseEnter={onMouseEnter}
//       onMouseLeave={onMouseLeave}
//       style={{
//         padding: '8px 12px', borderRadius: 8, display: 'flex',
//         alignItems: 'center', gap: 10, fontSize: 13, userSelect: 'none',
//         cursor: isDragging ? 'grabbing' : 'grab', opacity: isDragging ? 0.5 : 1,
//         background: isOnCanvas ? '#f0f9ff' : '#f8fafc',
//         border: isOnCanvas ? '1px solid #38bdf8' : '1px solid #e2e8f0',
//         marginBottom: 6,
//       }}
//     >
//       <span>{item.label}</span>
//       {isOnCanvas && (
//         <span style={{ marginLeft: 'auto', background: '#38bdf8', color: '#fff', borderRadius: 10, fontSize: 9, padding: '2px 6px' }}>
//           on canvas
//         </span>
//       )}
//     </div>
//   );
// }

// // ─── Canvas Drop Zone ─────────────────────────────────────────────────────────
// function CanvasDropZone({ children, onDrop, onCanvasClick, onWheel, canvasRectRef, style }) {
//   const dropRef = useRef(null);
//   const [, drop] = useDrop(() => ({
//     accept: 'SIDEBAR_ELEMENT',
//     drop: (item, monitor) => {
//       const offset = monitor.getClientOffset();
//       if (!offset || !dropRef.current) return;
//       const rect = dropRef.current.getBoundingClientRect();
//       if (canvasRectRef) canvasRectRef.current = rect;
//       onDrop(item, offset.x - rect.left, offset.y - rect.top);
//     },
//   }), [onDrop]);

//   const setRef = useCallback((el) => {
//     dropRef.current = el;
//     drop(el);
//     if (canvasRectRef) canvasRectRef.current = el ? el.getBoundingClientRect() : null;
//   }, [drop]);

//   return (
//     <div ref={setRef} style={style} onMouseDown={onCanvasClick} onWheel={onWheel}>
//       {children}
//     </div>
//   );
// }

// // ─── Resize Handles ───────────────────────────────────────────────────────────
// function ResizeHandles({ onResizeStart }) {
//   const handles = [
//     { p: 'nw', s: { top: -4, left: -4, cursor: 'nw-resize' } },
//     { p: 'n', s: { top: -4, left: '50%', transform: 'translateX(-50%)', cursor: 'n-resize' } },
//     { p: 'ne', s: { top: -4, right: -4, cursor: 'ne-resize' } },
//     { p: 'e', s: { top: '50%', right: -4, transform: 'translateY(-50%)', cursor: 'e-resize' } },
//     { p: 'se', s: { bottom: -4, right: -4, cursor: 'se-resize' } },
//     { p: 's', s: { bottom: -4, left: '50%', transform: 'translateX(-50%)', cursor: 's-resize' } },
//     { p: 'sw', s: { bottom: -4, left: -4, cursor: 'sw-resize' } },
//     { p: 'w', s: { top: '50%', left: -4, transform: 'translateY(-50%)', cursor: 'w-resize' } },
//   ];
//   return handles.map((h, i) => (
//     <div
//       key={i}
//       style={{
//         position: 'absolute', width: 8, height: 8,
//         background: '#3b82f6', border: '1.5px solid white',
//         borderRadius: 2, zIndex: 10000, ...h.s,
//       }}
//       onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); onResizeStart(e, h.p); }}
//     />
//   ));
// }

// // ─── Canvas Element ───────────────────────────────────────────────────────────
// function CanvasElement({
//   element, isSelected, isHighlighted, zoom, onSelect, onDragStart,
//   onResizeStart, onDoubleClick, editingId, editContent, setEditContent, onEditBlur,
// }) {
//   const isPlaceholder = element.isPlaceholder && isPlaceholderTag(element.content);
//   const displayText = resolveDisplayText(element);

//   const baseStyle = {
//     position: 'absolute',
//     left: element.x * zoom,
//     top: element.y * zoom,
//     width: element.width * zoom,
//     height: element.height * zoom,
//     transform: `rotate(${element.rotation || 0}deg)`,
//     zIndex: (element.zIndex || 0) + (isSelected ? 1000 : 0),
//     opacity: element.opacity ?? 1,
//     cursor: 'move',
//     boxSizing: 'border-box',
//     boxShadow: element.shadowX || element.shadowY
//       ? `${element.shadowX || 0}px ${element.shadowY || 0}px ${element.shadowBlur || 0}px ${element.shadowColor || 'rgba(0,0,0,0.2)'}`
//       : 'none',
//   };

//   if (element.type === 'text') {
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           fontFamily: element.fontFamily || 'Arial',
//           fontSize: `${(element.fontSize || 16) * zoom}px`,
//           fontWeight: element.fontWeight || '400',
//           color: element.fontColor || '#000000',
//           textAlign: element.textAlign || 'left',
//           lineHeight: element.lineHeight || 1.4,
//           letterSpacing: `${(element.letterSpacing || 0) * zoom}px`,
//           backgroundColor: isPlaceholder ? 'rgba(56, 189, 248, 0.08)' : (element.backgroundColor || 'transparent'),
//           padding: `${(element.paddingTop || 0) * zoom}px ${(element.paddingRight || 0) * zoom}px ${(element.paddingBottom || 0) * zoom}px ${(element.paddingLeft || 0) * zoom}px`,
//           border: isPlaceholder
//             ? `1px dashed #38bdf8`
//             : element.borderWidth
//               ? `${element.borderWidth * zoom}px ${element.borderStyle || 'solid'} ${element.borderColor || '#ccc'}`
//               : 'none',
//           borderRadius: (element.borderRadius || 0) * zoom,
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//           whiteSpace: 'pre-wrap',
//           wordBreak: 'break-word',
//           overflow: 'hidden',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: element.textAlign === 'center' ? 'center' : element.textAlign === 'right' ? 'flex-end' : 'flex-start',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//         onDoubleClick={() => onDoubleClick(element.id, element.content)}
//       >
//         {editingId === element.id ? (
//           <textarea
//             value={editContent}
//             onChange={(e) => setEditContent(e.target.value)}
//             onBlur={onEditBlur}
//             onKeyDown={(e) => { if (e.key === 'Escape') onEditBlur(); }}
//             autoFocus
//             style={{
//               width: '100%',
//               height: '100%',
//               border: 'none',
//               background: 'transparent',
//               resize: 'none',
//               font: 'inherit',
//               outline: 'none',
//               overflow: 'hidden',
//               scrollbarWidth: 'none',
//               msOverflowStyle: 'none',
//             }}
//             className="no-scrollbar"
//           />
//         ) : (
//           <div style={{ 
//             width: '100%', 
//             height: '100%', 
//             overflow: 'hidden',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: element.textAlign === 'center' ? 'center' : element.textAlign === 'right' ? 'flex-end' : 'flex-start',
//           }}>
//             {displayText}
//           </div>
//         )}
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'shape') {
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           backgroundColor: element.fillColor || '#3b82f6',
//           border: element.strokeWidth
//             ? `${element.strokeWidth * zoom}px ${element.borderStyle || 'solid'} ${element.strokeColor || '#000'}`
//             : 'none',
//           borderRadius: (element.borderRadius || 0) * zoom,
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'line') {
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           backgroundColor: element.strokeColor || '#cbd5e1',
//           borderRadius: (element.borderRadius || 0) * zoom,
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   if (element.type === 'image') {
//     return (
//       <div
//         style={{
//           ...baseStyle,
//           borderRadius: (element.borderRadius || 0) * zoom,
//           border: element.borderWidth
//             ? `${element.borderWidth * zoom}px ${element.borderStyle || 'solid'} ${element.borderColor || '#ccc'}`
//             : 'none',
//           overflow: 'hidden',
//           outline: isSelected ? '2px solid #3b82f6' : 'none',
//           outlineOffset: '2px',
//           display: 'flex',
//           alignItems: 'center',
//           justifyContent: 'center',
//           backgroundColor: element.backgroundColor || 'transparent',
//         }}
//         onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
//       >
//         {element.imageSrc ? (
//           <img
//             src={element.imageSrc}
//             alt=""
//             style={{
//               width: '100%',
//               height: '100%',
//               objectFit: element.objectFit || 'contain',
//               display: 'block',
//             }}
//           />
//         ) : (
//           <div style={{
//             width: '100%',
//             height: '100%',
//             backgroundColor: '#f1f5f9',
//             display: 'flex',
//             alignItems: 'center',
//             justifyContent: 'center',
//             fontSize: '24px',
//             color: '#94a3b8',
//           }}>
//             🖼️
//           </div>
//         )}
//         {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
//       </div>
//     );
//   }

//   return null;
// }

// // ─── Page Thumbnail ───────────────────────────────────────────────────────────
// function PageThumbnail({ page, pageIndex, isActive, canvasSize, background, onClick, onDuplicate, onDelete, totalPages }) {
//   const scale = 80 / canvasSize.width;
//   const thumbH = canvasSize.height * scale;
//   return (
//     <div style={{ cursor: 'pointer', marginBottom: 8, position: 'relative' }} onClick={onClick}>
//       <div style={{
//         width: 80, height: Math.min(thumbH, 120), position: 'relative',
//         overflow: 'hidden', borderRadius: 4,
//         border: isActive ? '2px solid #3b82f6' : '2px solid transparent',
//         background: background.color || '#ffffff',
//         boxShadow: isActive ? '0 0 0 1px #3b82f6' : '0 2px 8px rgba(0,0,0,0.3)',
//       }}>
//         {page.slice(0, 20).map((el) => (
//           <div key={el.id} style={{
//             position: 'absolute',
//             left: el.x * scale, top: el.y * scale,
//             width: el.width * scale, height: el.height * scale,
//             backgroundColor: el.type === 'text' ? (el.fontColor || '#94a3b8') : el.type === 'shape' ? (el.fillColor || '#3b82f6') : (el.strokeColor || '#cbd5e1'),
//             opacity: 0.5, borderRadius: (el.borderRadius || 0) * scale,
//           }} />
//         ))}
//       </div>
//       <div style={{ textAlign: 'center', marginTop: 4, fontSize: 9, color: isActive ? '#38bdf8' : '#94a3b8' }}>
//         Page {pageIndex + 1}
//       </div>
//       {totalPages > 1 && (
//         <div style={{ position: 'absolute', top: 2, right: 2, display: 'flex', gap: 2 }}>
//           <button 
//             onClick={(e) => { e.stopPropagation(); onDuplicate(pageIndex); }}
//             style={{ background: '#1e293b', border: 'none', borderRadius: 2, fontSize: 8, color: '#fff', cursor: 'pointer', padding: '2px 4px' }}
//           >
//             ⧉
//           </button>
//           <button 
//             onClick={(e) => { e.stopPropagation(); onDelete(pageIndex); }}
//             style={{ background: '#ef4444', border: 'none', borderRadius: 2, fontSize: 8, color: '#fff', cursor: 'pointer', padding: '2px 4px' }}
//           >
//             ✕
//           </button>
//         </div>
//       )}
//     </div>
//   );
// }

// // ─── Main Template Builder ────────────────────────────────────────────────────
// function TemplateBuilder() {
//   const navigate = useNavigate();
//   const searchParams = new URLSearchParams(window.location.search);
//   const mode = searchParams.get('mode');
//   const templateId = searchParams.get('templateId');

//   const [pages, setPages] = useState([[]]);
//   const [originalPages, setOriginalPages] = useState([[]]); // Store original placeholders
//   const [activePage, setActivePage] = useState(0);
//   const [canvasSize, setCanvasSize] = useState({ width: 794, height: 1123 });
//   const [background, setBackground] = useState({ color: '#ffffff', image: null });
//   const [zoom, setZoom] = useState(0.72);
//   const [pan, setPan] = useState({ x: 0, y: 0 });
//   const [showGrid, setShowGrid] = useState(false);
//   const [snapEnabled, setSnapEnabled] = useState(true);
//   const [gridSize, setGridSize] = useState(10);
//   const [selectedId, setSelectedId] = useState(null);
//   const [editingId, setEditingId] = useState(null);
//   const [editContent, setEditContent] = useState('');
//   const [templateName, setTemplateName] = useState('My Template');
//   const [dragging, setDragging] = useState(null);
//   const [resizing, setResizing] = useState(null);
//   const [isPanning, setIsPanning] = useState(false);
//   const [panStart, setPanStart] = useState({ x: 0, y: 0 });
//   const [activeTab, setActiveTab] = useState('elements');
//   const [rightPanelTab, setRightPanelTab] = useState('properties');
//   const [hoveredPlaceholder, setHoveredPlaceholder] = useState(null);
//   const [showPreview, setShowPreview] = useState(false);
//   const [previewPages, setPreviewPages] = useState(null);
//   const [showSaveSuccess, setShowSaveSuccess] = useState(false);
//   const [history, setHistory] = useState([[[]]]);
//   const [historyIndex, setHistoryIndex] = useState(0);
//   const [customFontsList, setCustomFontsList] = useState([]);
//   const [showDummyData, setShowDummyData] = useState(false); // Toggle state for dummy data
//   const [dummyDataPages, setDummyDataPages] = useState(null); // Store dummy data separately
  
//   // Canvas border states
//   const [canvasBorderWidth, setCanvasBorderWidth] = useState(0);
//   const [canvasBorderColor, setCanvasBorderColor] = useState('#cccccc');
//   const [canvasBorderStyle, setCanvasBorderStyle] = useState('solid');
//   const [canvasBorderRadius, setCanvasBorderRadius] = useState(0);
//   const [canvasBorderType, setCanvasBorderType] = useState('outer');
//   const [canvasBorderPadding, setCanvasBorderPadding] = useState(0);

//   const pagesRef = useRef([[]]);
//   const activePageRef = useRef(0);
//   const zoomRef = useRef(zoom);
//   const snapRef = useRef(snapEnabled);
//   const gridSizeRef = useRef(gridSize);
//   const canvasRectRef = useRef(null);

//   useEffect(() => { pagesRef.current = pages; }, [pages]);
//   useEffect(() => { activePageRef.current = activePage; }, [activePage]);
//   useEffect(() => { zoomRef.current = zoom; }, [zoom]);
//   useEffect(() => { snapRef.current = snapEnabled; }, [snapEnabled]);
//   useEffect(() => { gridSizeRef.current = gridSize; }, [gridSize]);

//   const elements = pages[activePage] || [];

//   const pushHistory = useCallback((newPages) => {
//     setHistory((prev) => {
//       const trimmed = prev.slice(0, historyIndex + 1);
//       return [...trimmed, JSON.parse(JSON.stringify(newPages))];
//     });
//     setHistoryIndex((prev) => prev + 1);
//   }, [historyIndex]);

//   const undo = useCallback(() => {
//     setHistoryIndex((prev) => {
//       if (prev <= 0) return prev;
//       const nextIdx = prev - 1;
//       setHistory((hist) => {
//         const snapshot = hist[nextIdx] || [[]];
//         setPages(snapshot);
//         pagesRef.current = snapshot;
//         return hist;
//       });
//       return nextIdx;
//     });
//   }, []);

//   const redo = useCallback(() => {
//     setHistoryIndex((prev) => {
//       setHistory((hist) => {
//         if (prev >= hist.length - 1) return hist;
//         const snapshot = hist[prev + 1] || [[]];
//         setPages(snapshot);
//         pagesRef.current = snapshot;
//         return hist;
//       });
//       return prev + 1;
//     });
//   }, []);

//   // Load template
//   useEffect(() => {
//     if (mode === 'uploaded') {
//       const raw = sessionStorage.getItem('extractedTemplate');
//       if (!raw) { toast.error('No template data found'); return; }
//       let data;
//       try { data = JSON.parse(raw); } catch { toast.error('Corrupted template data'); return; }

//       let initialPages;
//       if (data.pages && Array.isArray(data.pages) && data.pages.length > 0) {
//         initialPages = data.pages;
//         console.log(`📄 Loaded ${data.pages.length} pages from template`);
//       } else if (data.elements && Array.isArray(data.elements)) {
//         initialPages = [data.elements];
//         console.log(`📄 Loaded 1 page with ${data.elements.length} elements`);
//       } else {
//         initialPages = [[]];
//       }
      
//       const fixedPages = initialPages.map(pg => pg.map((el, i) => ({
//         ...el,
//         zIndex: el.zIndex !== undefined ? el.zIndex : i,
//         visible: el.visible !== false,
//         opacity: el.opacity ?? 1,
//         rotation: el.rotation || 0,
//         fontColor: el.fontColor || '#000000',
//       })));
      
//       setPages(fixedPages);
//       setOriginalPages(JSON.parse(JSON.stringify(fixedPages))); // Store original
//       pagesRef.current = fixedPages;
//       setCanvasSize(data.canvasSize || { width: 794, height: 1123 });
//       setBackground(data.background || { color: '#ffffff', image: null });
//       setTemplateName(data.templateName || 'Uploaded Template');
//       setActivePage(0);
//       activePageRef.current = 0;
//       setHistory([JSON.parse(JSON.stringify(fixedPages))]);
//       setHistoryIndex(0);
//       toast.success(`Loaded ${fixedPages.length} page(s) with ${data.elementCount || 'multiple'} elements`);
//     } else if (mode === 'new') {
//       setPages([[]]);
//       setOriginalPages([[]]);
//       pagesRef.current = [[]];
//       setTemplateName('New Template');
//       setHistory([[[]]]);
//       setHistoryIndex(0);
//     } else if (templateId) {
//       const raw = localStorage.getItem('tb_templates');
//       if (raw) {
//         try {
//           const templates = JSON.parse(raw);
//           const tpl = templates.find((t) => t.id === templateId);
//           if (tpl) {
//             const loadedPages = tpl.pages?.length > 0 ? tpl.pages : [tpl.elements || []];
//             setPages(loadedPages);
//             setOriginalPages(JSON.parse(JSON.stringify(loadedPages))); // Store original
//             pagesRef.current = loadedPages;
//             setCanvasSize(tpl.canvasSize || { width: 794, height: 1123 });
//             setBackground(tpl.background || { color: '#ffffff', image: null });
//             setTemplateName(tpl.name);
//             setActivePage(0);
//             activePageRef.current = 0;
//             setHistory([JSON.parse(JSON.stringify(loadedPages))]);
//             setHistoryIndex(0);
//             toast.success(`Loaded template with ${loadedPages.length} page(s)`);
//           }
//         } catch (e) { console.error('Failed to load template:', e); }
//       }
//     }
//   }, [mode, templateId]);

//   // Toggle dummy data on/off
//   const toggleDummyData = useCallback(async () => {
//     if (showDummyData) {
//       // Turn OFF dummy data - restore original placeholders
//       if (originalPages && originalPages.length > 0) {
//         setPages(JSON.parse(JSON.stringify(originalPages)));
//         pagesRef.current = JSON.parse(JSON.stringify(originalPages));
//         pushHistory(JSON.parse(JSON.stringify(originalPages)));
//         toast.success('Placeholders restored');
//       }
//       setShowDummyData(false);
//     } else {
//       // Turn ON dummy data - load from API
//       const toastId = toast.loading('Loading dummy data...');
//       try {
//         const allElements = pagesRef.current.flat();
        
//         const response = await fetch(`${API_URL}/api/preview-dummy`, {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({
//             elements: allElements,
//             templateName: templateName,
//             canvasWidth: canvasSize.width,
//           }),
//         });

//         if (!response.ok) throw new Error(`HTTP ${response.status}`);
//         const data = await response.json();

//         if (data.success && Array.isArray(data.elements)) {
//           const filledFlat = data.elements;
//           let offset = 0;
//           const filledPages = pagesRef.current.map((pg) => {
//             const slice = filledFlat.slice(offset, offset + pg.length);
//             offset += pg.length;
//             return slice;
//           });
          
//           setPages(filledPages);
//           pagesRef.current = filledPages;
//           setDummyDataPages(JSON.parse(JSON.stringify(filledPages)));
//           pushHistory(filledPages);
          
//           toast.dismiss(toastId);
//           toast.success('Dummy data loaded!');
//           setShowDummyData(true);
//         } else {
//           throw new Error('Invalid response from server');
//         }
//       } catch (e) {
//         toast.dismiss(toastId);
//         toast.error(`Failed: ${e.message}`);
//       }
//     }
//   }, [showDummyData, originalPages, templateName, canvasSize.width, pushHistory]);

//   const addPage = useCallback(() => {
//     const newPages = [...pagesRef.current, []];
//     setPages(newPages);
//     pagesRef.current = newPages;
//     // Also update originalPages if we're not in dummy mode
//     if (!showDummyData) {
//       setOriginalPages(JSON.parse(JSON.stringify(newPages)));
//     }
//     setActivePage(newPages.length - 1);
//     activePageRef.current = newPages.length - 1;
//     pushHistory(newPages);
//     toast.success(`Page ${newPages.length} added`);
//   }, [pushHistory, showDummyData]);

//   const deletePage = useCallback((idx) => {
//     if (pagesRef.current.length <= 1) { 
//       toast.error('Cannot delete the only page'); 
//       return; 
//     }
//     const newPages = pagesRef.current.filter((_, i) => i !== idx);
//     setPages(newPages);
//     pagesRef.current = newPages;
//     if (!showDummyData) {
//       setOriginalPages(JSON.parse(JSON.stringify(newPages)));
//     }
//     const nextPage = Math.min(activePageRef.current, newPages.length - 1);
//     setActivePage(nextPage);
//     activePageRef.current = nextPage;
//     setSelectedId(null);
//     pushHistory(newPages);
//     toast.success('Page deleted');
//   }, [pushHistory, showDummyData]);

//   const duplicatePage = useCallback((idx) => {
//     const newPages = [...pagesRef.current];
//     const clone = JSON.parse(JSON.stringify(newPages[idx])).map((el) => ({
//       ...el,
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
//     }));
//     newPages.splice(idx + 1, 0, clone);
//     setPages(newPages);
//     pagesRef.current = newPages;
//     if (!showDummyData) {
//       setOriginalPages(JSON.parse(JSON.stringify(newPages)));
//     }
//     setActivePage(idx + 1);
//     activePageRef.current = idx + 1;
//     pushHistory(newPages);
//     toast.success('Page duplicated');
//   }, [pushHistory, showDummyData]);

//   const addElementFromDrop = useCallback((type, defaultProps, pixelX, pixelY) => {
//     const z = zoomRef.current;
//     const gs = gridSizeRef.current;
//     const snap = (v) => (snapRef.current ? Math.round(v / gs) * gs : v);
//     const canvasX = snap(pixelX / z - (defaultProps.width || 100) / 2);
//     const canvasY = snap(pixelY / z - (defaultProps.height || 50) / 2);
//     const currentPage = pagesRef.current[activePageRef.current] || [];
//     const maxZ = currentPage.reduce((m, el) => Math.max(m, el.zIndex || 0), 0);

//     const newEl = {
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
//       type, x: Math.max(0, canvasX), y: Math.max(0, canvasY),
//       width: defaultProps.width || 100, height: defaultProps.height || 50,
//       zIndex: type === 'text' ? maxZ + 100 : maxZ + 1,
//       rotation: 0, opacity: 1, visible: true, locked: false,
//       fontColor: '#000000',
//       ...defaultProps,
//     };

//     const newPages = pagesRef.current.map((pg, i) =>
//       i === activePageRef.current ? [...pg, newEl] : pg
//     );
//     setPages(newPages);
//     pagesRef.current = newPages;
//     if (!showDummyData) {
//       setOriginalPages(JSON.parse(JSON.stringify(newPages)));
//     }
//     setSelectedId(newEl.id);
//     pushHistory(newPages);
//   }, [pushHistory, showDummyData]);

//   const handleCanvasDrop = useCallback((item, pixelX, pixelY) => {
//     addElementFromDrop(item.type, item.defaultProps, pixelX, pixelY);
//     toast.success(`Added ${item.label}`);
//   }, [addElementFromDrop]);

//   const updateElement = useCallback((id, updates) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.map((el) => (el.id === id ? { ...el, ...updates } : el)) : pg
//       );
//       pagesRef.current = next;
//       if (!showDummyData) {
//         setOriginalPages(JSON.parse(JSON.stringify(next)));
//       }
//       return next;
//     });
//   }, [showDummyData]);

//   const updateElementAndSave = useCallback((id, updates) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.map((el) => (el.id === id ? { ...el, ...updates } : el)) : pg
//       );
//       pagesRef.current = next;
//       if (!showDummyData) {
//         setOriginalPages(JSON.parse(JSON.stringify(next)));
//       }
//       pushHistory(next);
//       return next;
//     });
//   }, [pushHistory, showDummyData]);

//   const deleteElement = useCallback((id) => {
//     setPages((prev) => {
//       const next = prev.map((pg, i) =>
//         i === activePageRef.current ? pg.filter((el) => el.id !== id) : pg
//       );
//       pagesRef.current = next;
//       if (!showDummyData) {
//         setOriginalPages(JSON.parse(JSON.stringify(next)));
//       }
//       pushHistory(next);
//       return next;
//     });
//     setSelectedId((s) => (s === id ? null : s));
//   }, [pushHistory, showDummyData]);

//   const duplicateElement = useCallback((element) => {
//     const currentPage = pagesRef.current[activePageRef.current] || [];
//     const maxZ = currentPage.reduce((m, el) => Math.max(m, el.zIndex || 0), 0);
//     const newEl = {
//       ...element,
//       id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
//       x: element.x + 20, y: element.y + 20, zIndex: maxZ + 1,
//     };
//     const newPages = pagesRef.current.map((pg, i) =>
//       i === activePageRef.current ? [...pg, newEl] : pg
//     );
//     setPages(newPages);
//     pagesRef.current = newPages;
//     if (!showDummyData) {
//       setOriginalPages(JSON.parse(JSON.stringify(newPages)));
//     }
//     setSelectedId(newEl.id);
//     pushHistory(newPages);
//   }, [pushHistory, showDummyData]);

//   const bringToFront = useCallback((id) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const maxZ = Math.max(...pg.map((el) => el.zIndex || 0), 0);
//     updateElementAndSave(id, { zIndex: maxZ + 1 });
//   }, [updateElementAndSave]);

//   const sendToBack = useCallback((id) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const minZ = Math.min(...pg.map((el) => el.zIndex || 0), 0);
//     updateElementAndSave(id, { zIndex: minZ - 1 });
//   }, [updateElementAndSave]);

//   const alignElement = useCallback((id, alignType) => {
//     const pg = pagesRef.current[activePageRef.current] || [];
//     const el = pg.find((e) => e.id === id);
//     if (!el) return;
//     const { width: cw, height: ch } = canvasSize;
//     const m = {
//       left: { x: 0 }, right: { x: cw - el.width },
//       centerH: { x: (cw - el.width) / 2 }, top: { y: 0 },
//       bottom: { y: ch - el.height }, centerV: { y: (ch - el.height) / 2 },
//     };
//     if (m[alignType]) updateElementAndSave(id, m[alignType]);
//   }, [canvasSize, updateElementAndSave]);

//   const saveTemplate = useCallback(() => {
//     const allEls = pagesRef.current.flat();
//     if (allEls.length === 0) { toast.error('Add some elements first'); return; }
//     const templates = JSON.parse(localStorage.getItem('tb_templates') || '[]');
//     const newTemplate = {
//       id: templateId || Date.now().toString(),
//       name: templateName,
//       pages: pagesRef.current,
//       elements: allEls,
//       canvasSize,
//       background,
//       placeholders: [...new Set(
//         allEls
//           .filter((el) => el.isPlaceholder && isPlaceholderTag(el.content))
//           .map((el) => el.content)
//       )],
//       pageCount: pagesRef.current.length,
//       createdAt: new Date().toISOString(),
//     };
//     const idx = templates.findIndex((t) => t.id === templateId);
//     if (idx >= 0) {
//       templates[idx] = { ...templates[idx], ...newTemplate, id: templates[idx].id };
//     } else {
//       templates.push(newTemplate);
//     }
//     localStorage.setItem('tb_templates', JSON.stringify(templates));
//     setShowSaveSuccess(true);
//     toast.success('Template saved!');
//   }, [templateName, canvasSize, background, templateId]);

//   const exportHTML = useCallback(() => {
//     const pagesHTML = pagesRef.current.map((pg) => {
//       const elHTML = pg.map((el) => {
//         if (el.type === 'text') {
//           const txt = resolveDisplayText(el);
//           return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;font-family:${el.fontFamily};font-size:${el.fontSize}px;font-weight:${el.fontWeight};color:${el.fontColor || '#000000'};text-align:${el.textAlign};white-space:pre-wrap;word-break:break-word;">${txt}</div>`;
//         }
//         if (el.type === 'shape') return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background:${el.fillColor};border-radius:${el.borderRadius || 0}px;"></div>`;
//         if (el.type === 'line') return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background:${el.strokeColor || '#cbd5e1'};"></div>`;
//         if (el.type === 'image' && el.imageSrc) return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background-size:cover;background-image:url(${el.imageSrc});border-radius:${el.borderRadius || 0}px;"></div>`;
//         return '';
//       }).join('');
//       return `<div style="width:${canvasSize.width}px;height:${canvasSize.height}px;background-color:${background.color};position:relative;margin:40px auto;box-shadow:0 20px 40px rgba(0,0,0,0.2);${canvasBorderWidth > 0 && canvasBorderType === 'outer' ? `border:${canvasBorderWidth}px ${canvasBorderStyle} ${canvasBorderColor};border-radius:${canvasBorderRadius}px;` : ''}${canvasBorderWidth > 0 && canvasBorderType === 'inner' ? `box-shadow:inset 0 0 0 ${canvasBorderWidth}px ${canvasBorderColor};border-radius:${canvasBorderRadius}px;` : ''}">${elHTML}</div>`;
//     }).join('');
//     const html = `<!DOCTYPE html><html><head><title>${templateName}</title><style>@import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');</style></head><body style="margin:0;background:#e2e8f0">${pagesHTML}</body></html>`;
//     const blob = new Blob([html], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${templateName}.html`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success('Exported as HTML');
//   }, [templateName, canvasSize, background, canvasBorderWidth, canvasBorderStyle, canvasBorderColor, canvasBorderRadius, canvasBorderType]);

//   const handlePreview = useCallback(async () => {
//     const toastId = toast.loading('Generating preview...');
//     try {
//       const allElements = pagesRef.current.flat();
      
//       const response = await fetch(`${API_URL}/api/preview-dummy`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           elements: allElements,
//           templateName: templateName,
//           canvasWidth: canvasSize.width,
//         }),
//       });

//       if (!response.ok) throw new Error(`HTTP ${response.status}`);
//       const data = await response.json();

//       if (data.success && Array.isArray(data.elements)) {
//         const filledFlat = data.elements;
//         let offset = 0;
//         const filledPages = pagesRef.current.map((pg) => {
//           const slice = filledFlat.slice(offset, offset + pg.length);
//           offset += pg.length;
//           return slice;
//         });
//         setPreviewPages(filledPages);
//         toast.dismiss(toastId);
//         toast.success(data.used_ai ? 'Preview generated with AI!' : 'Preview ready');
//       } else {
//         throw new Error('Invalid response from server');
//       }
//     } catch (e) {
//       toast.dismiss(toastId);
//       toast.error(`Preview failed: ${e.message}`);
//       setPreviewPages(null);
//     }
//     setShowPreview(true);
//   }, [templateName, canvasSize.width]);

//   const onDragStart = useCallback((e, element) => {
//     if (element.locked) return;
//     setDragging({
//       id: element.id,
//       startX: e.clientX, startY: e.clientY,
//       originalX: element.x, originalY: element.y,
//     });
//   }, []);

//   const onResizeStart = useCallback((e, element, direction) => {
//     setResizing({
//       id: element.id,
//       startX: e.clientX, startY: e.clientY,
//       originalWidth: element.width, originalHeight: element.height,
//       originalX: element.x, originalY: element.y,
//       direction,
//     });
//   }, []);

//   const onWheel = useCallback((e) => {
//     if (e.ctrlKey || e.metaKey) {
//       e.preventDefault();
//       setZoom((z) => Math.max(0.3, Math.min(3, z + (e.deltaY > 0 ? -0.05 : 0.05))));
//     } else if (e.shiftKey) {
//       e.preventDefault();
//       setPan((p) => ({ x: p.x - e.deltaX, y: p.y - e.deltaY }));
//     }
//   }, []);

//   useEffect(() => {
//     const snap = (v, gs) => (snapRef.current ? Math.round(v / gs) * gs : v);
//     const handleMouseMove = (e) => {
//       const gs = gridSizeRef.current;
//       const z = zoomRef.current;
//       if (dragging) {
//         updateElement(dragging.id, {
//           x: snap(dragging.originalX + (e.clientX - dragging.startX) / z, gs),
//           y: snap(dragging.originalY + (e.clientY - dragging.startY) / z, gs),
//         });
//       }
//       if (resizing) {
//         const dx = (e.clientX - resizing.startX) / z;
//         const dy = (e.clientY - resizing.startY) / z;
//         let nw = resizing.originalWidth, nh = resizing.originalHeight;
//         let nx = resizing.originalX, ny = resizing.originalY;
//         if (resizing.direction.includes('e')) nw = Math.max(20, resizing.originalWidth + dx);
//         if (resizing.direction.includes('w')) { nw = Math.max(20, resizing.originalWidth - dx); nx = resizing.originalX + (resizing.originalWidth - nw); }
//         if (resizing.direction.includes('s')) nh = Math.max(20, resizing.originalHeight + dy);
//         if (resizing.direction.includes('n')) { nh = Math.max(20, resizing.originalHeight - dy); ny = resizing.originalY + (resizing.originalHeight - nh); }
//         updateElement(resizing.id, { width: snap(nw, gs), height: snap(nh, gs), x: snap(nx, gs), y: snap(ny, gs) });
//       }
//       if (isPanning) {
//         setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
//       }
//     };
//     const handleMouseUp = () => {
//       if (dragging || resizing) pushHistory(pagesRef.current);
//       setDragging(null);
//       setResizing(null);
//       setIsPanning(false);
//     };
//     window.addEventListener('mousemove', handleMouseMove);
//     window.addEventListener('mouseup', handleMouseUp);
//     return () => { window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseup', handleMouseUp); };
//   }, [dragging, resizing, isPanning, panStart, updateElement, pushHistory]);

//   useEffect(() => {
//     const onKey = (e) => {
//       if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
//       if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveTemplate(); }
//       if ((e.ctrlKey || e.metaKey) && e.key === 'd' && selectedId) {
//         e.preventDefault();
//         const el = (pagesRef.current[activePageRef.current] || []).find((e) => e.id === selectedId);
//         if (el) duplicateElement(el);
//       }
//       if (e.key === 'Delete' && selectedId) deleteElement(selectedId);
//       if (e.key === 'Escape') { setSelectedId(null); setEditingId(null); }
//     };
//     window.addEventListener('keydown', onKey);
//     return () => window.removeEventListener('keydown', onKey);
//   }, [undo, redo, saveTemplate, selectedId, duplicateElement, deleteElement]);

//   const selectedElement = elements.find((el) => el.id === selectedId);
//   const highlightedIds = hoveredPlaceholder
//     ? new Set(elements.filter((el) => el.content === hoveredPlaceholder).map((el) => el.id))
//     : new Set();
//   const allPlaceholders = new Set(
//     pages.flat()
//       .filter((el) => el.isPlaceholder && isPlaceholderTag(el.content))
//       .map((el) => el.content)
//   );
//   const gridPattern = showGrid
//     ? `url("data:image/svg+xml,%3Csvg width='${gridSize * zoom}' height='${gridSize * zoom}' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M ${gridSize * zoom} 0 L 0 0 0 ${gridSize * zoom}' fill='none' stroke='rgba(56,189,248,0.15)' stroke-width='0.5'/%3E%3C/svg%3E")`
//     : 'none';

//   const groups = [...new Set(SIDEBAR_ITEMS.map((i) => i.group))];

//   const handleFontAdded = useCallback((fontName) => {
//     setCustomFontsList(prev => [...prev, fontName]);
//   }, []);

//   const allFontFamilies = [...FONT_FAMILIES, ...customFontsList];

//   return (
//     <DndProvider backend={HTML5Backend}>
//       <div style={styles.app}>
//         <Toaster position="bottom-right" />

//         {showPreview && (
//           <PreviewModal
//             pages={previewPages || pages}
//             canvasSize={canvasSize}
//             background={background}
//             templateName={templateName}
//             onClose={() => { setShowPreview(false); setPreviewPages(null); }}
//           />
//         )}

//         {showSaveSuccess && (
//           <SaveSuccessModal
//             templateName={templateName}
//             onClose={() => setShowSaveSuccess(false)}
//             onGoGallery={() => { setShowSaveSuccess(false); navigate('/templates'); }}
//             onPreview={() => { setShowSaveSuccess(false); handlePreview(); }}
//           />
//         )}

//         {/* Top Toolbar */}
//         <div style={styles.topToolbar}>
//           <div style={styles.logoSection}>
//             <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
//             <input
//               value={templateName}
//               onChange={(e) => setTemplateName(e.target.value)}
//               style={styles.templateNameInput}
//             />
//           </div>
//           <div style={styles.toolsSection}>
//             <button style={styles.iconBtn} onClick={undo} title="Undo (Ctrl+Z)">↩</button>
//             <button style={styles.iconBtn} onClick={redo} title="Redo (Ctrl+Y)">↪</button>
//             <div style={styles.divider} />
//             <button style={styles.iconBtn} onClick={() => setZoom((z) => Math.max(0.3, z - 0.1))}>−</button>
//             <span style={styles.zoomValue}>{Math.round(zoom * 100)}%</span>
//             <button style={styles.iconBtn} onClick={() => setZoom((z) => Math.min(3, z + 0.1))}>+</button>
//             <button style={styles.iconBtn} onClick={() => { setZoom(0.72); setPan({ x: 0, y: 0 }); }}>⊡</button>
//             <div style={styles.divider} />
//             <button style={{ ...styles.iconBtn, background: showGrid ? '#3b82f6' : 'transparent', color: showGrid ? '#fff' : '#94a3b8' }} onClick={() => setShowGrid((v) => !v)} title="Toggle Grid">⊞</button>
//             <button style={{ ...styles.iconBtn, background: snapEnabled ? '#3b82f6' : 'transparent', color: snapEnabled ? '#fff' : '#94a3b8' }} onClick={() => setSnapEnabled((v) => !v)} title="Snap to Grid">⊹</button>
//             <div style={styles.divider} />
//             <button style={{ ...styles.iconBtn, fontSize: 12, width: 'auto', padding: '0 8px', color: '#94a3b8' }} onClick={addPage} title="Add Page">+ Page</button>
//             <span style={{ color: '#64748b', fontSize: 11, padding: '0 4px' }}>{activePage + 1}/{pages.length}</span>
//           </div>
//           <div style={styles.actionsSection}>
//             <button 
//               style={{
//                 ...styles.actionBtn, 
//                 background: showDummyData ? '#ef4444' : '#8b5cf6',
//               }} 
//               onClick={toggleDummyData}
//             >
//               {showDummyData ? '👁 Hide Data' : '👁 View Data'}
//             </button>
//             <button style={styles.actionBtn} onClick={handlePreview}>
//               🔍 Preview
//             </button>
//             <button style={styles.actionBtn} onClick={exportHTML}>
//               📄 HTML
//             </button>
//             <button style={styles.actionBtn} onClick={() => window.print()}>
//               🖨️ PDF
//             </button>
//             <button style={{...styles.actionBtn, background: '#10b981', fontWeight: 700}} onClick={saveTemplate}>
//               💾 Save
//             </button>
//           </div>
//         </div>

//         {/* Main Content */}
//         <div style={styles.mainContent}>
//           {/* Left Sidebar */}
//           <div style={styles.leftSidebar}>
//             <div style={styles.sidebarTabs}>
//               {['elements', 'layers', 'themes', 'fonts'].map((tab) => (
//                 <button
//                   key={tab}
//                   style={{ ...styles.sidebarTab, background: activeTab === tab ? '#fff' : 'transparent', color: activeTab === tab ? '#3b82f6' : '#64748b' }}
//                   onClick={() => setActiveTab(tab)}
//                 >
//                   {tab === 'fonts' ? 'Fonts' : tab.charAt(0).toUpperCase() + tab.slice(1)}
//                 </button>
//               ))}
//             </div>
//             <div style={styles.sidebarContent}>
//               {activeTab === 'elements' && (
//                 <div>
//                   {allPlaceholders.size > 0 && (
//                     <div style={styles.onCanvasBanner}>
//                       <span style={{ fontSize: 11, fontWeight: 600, color: '#0e7490' }}>
//                         🎯 {allPlaceholders.size} placeholder{allPlaceholders.size > 1 ? 's' : ''} on canvas
//                       </span>
//                       <span style={{ fontSize: 10, color: '#64748b' }}>Hover to highlight</span>
//                     </div>
//                   )}
//                   {groups.map((group) => (
//                     <div key={group}>
//                       <div style={styles.sectionTitle}>{group}</div>
//                       <div style={styles.draggableGrid}>
//                         {SIDEBAR_ITEMS.filter((i) => i.group === group).map((item) => (
//                           <DraggableItem
//                             key={item.label}
//                             item={item}
//                             isOnCanvas={item.placeholder ? allPlaceholders.has(item.placeholder) : false}
//                             onMouseEnter={() => item.placeholder && setHoveredPlaceholder(item.placeholder)}
//                             onMouseLeave={() => setHoveredPlaceholder(null)}
//                           />
//                         ))}
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}

//               {activeTab === 'layers' && (
//                 <div>
//                   <div style={styles.layerControls}>
//                     <span>{elements.length} elements · Page {activePage + 1}</span>
//                     <button style={styles.clearBtn} onClick={() => {
//                       if (window.confirm('Clear this page?')) {
//                         const newPages = [...pagesRef.current];
//                         newPages[activePageRef.current] = [];
//                         setPages(newPages);
//                         pagesRef.current = newPages;
//                         if (!showDummyData) {
//                           setOriginalPages(JSON.parse(JSON.stringify(newPages)));
//                         }
//                         setSelectedId(null);
//                         pushHistory(newPages);
//                       }
//                     }}>Clear Page</button>
//                   </div>
//                   {[...elements]
//                     .sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0))
//                     .map((el) => (
//                       <div
//                         key={el.id}
//                         style={{
//                           ...styles.layerItem,
//                           background: selectedId === el.id ? '#eff6ff' : highlightedIds.has(el.id) ? '#fef9c3' : 'transparent',
//                           border: selectedId === el.id ? '1px solid #3b82f6' : highlightedIds.has(el.id) ? '1px solid #f59e0b' : '1px solid transparent',
//                         }}
//                         onClick={() => setSelectedId(el.id)}
//                       >
//                         <span style={styles.layerIcon}>{el.type === 'text' ? 'T' : el.type === 'image' ? '🖼' : '◻'}</span>
//                         <span style={styles.layerName}>{resolveDisplayText(el).slice(0, 20) || el.type}</span>
//                         <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); updateElement(el.id, { visible: !el.visible }); }}>
//                           {el.visible !== false ? '👁' : '🙈'}
//                         </button>
//                         <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); duplicateElement(el); }}>⧉</button>
//                         <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); deleteElement(el.id); }}>🗑</button>
//                       </div>
//                     ))}
//                 </div>
//               )}

//               {activeTab === 'themes' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Canvas Background</div>
//                   <input type="color" value={background.color} onChange={(e) => setBackground({ ...background, color: e.target.value, image: null })} style={styles.colorPicker} />
//                   <label style={styles.uploadLabel}>
//                     🖼️ Background Image
//                     <input type="file" accept="image/*" hidden onChange={(e) => {
//                       const file = e.target.files[0];
//                       if (file) { const r = new FileReader(); r.onload = (ev) => setBackground({ color: '#ffffff', image: ev.target.result }); r.readAsDataURL(file); }
//                     }} />
//                   </label>
//                   <button style={styles.resetBtn} onClick={() => setBackground({ color: '#ffffff', image: null })}>Reset Background</button>
//                   <div style={styles.sectionTitle}>Theme Presets</div>
//                   {THEMES.map((theme, i) => (
//                     <button key={i} style={styles.themeBtn} onClick={() => setBackground({ color: theme.bg, image: null })}>
//                       <div style={{ display: 'flex', gap: 4 }}>
//                         <span style={{ width: 20, height: 20, background: theme.bg, borderRadius: 4, border: '1px solid #ddd' }} />
//                       </div>
//                       <span style={{ fontSize: 12, color: '#334155' }}>{theme.name}</span>
//                     </button>
//                   ))}
//                 </div>
//               )}

//               {activeTab === 'fonts' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Custom Fonts</div>
//                   <CustomFontUpload onFontAdded={handleFontAdded} />
//                   <div style={styles.sectionTitle}>Available Fonts</div>
//                   <div style={{ maxHeight: 400, overflowY: 'auto' }}>
//                     {allFontFamilies.map((font) => (
//                       <div key={font} style={styles.fontItem}>
//                         <span style={{ fontFamily: font }}>{font}</span>
//                         <button
//                           style={styles.fontApplyBtn}
//                           onClick={() => {
//                             if (selectedElement && selectedElement.type === 'text') {
//                               updateElementAndSave(selectedId, { fontFamily: font });
//                               toast.success(`Font changed to ${font}`);
//                             } else {
//                               toast.error('Select a text element first');
//                             }
//                           }}
//                         >
//                           Apply
//                         </button>
//                       </div>
//                     ))}
//                   </div>
//                 </div>
//               )}
//             </div>
//           </div>

//           {/* Page Panel */}
//           <div style={styles.pagePanel}>
//             <div style={{ padding: '8px 6px 4px', fontSize: 10, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' }}>Pages</div>
//             <div style={{ flex: 1, overflowY: 'auto', padding: '4px 6px' }}>
//               {pages.map((pg, i) => (
//                 <PageThumbnail
//                   key={i} page={pg} pageIndex={i} isActive={activePage === i}
//                   canvasSize={canvasSize} background={background}
//                   onClick={() => { setActivePage(i); activePageRef.current = i; setSelectedId(null); }}
//                   onDuplicate={duplicatePage}
//                   onDelete={deletePage}
//                   totalPages={pages.length}
//                 />
//               ))}
//             </div>
//             <button onClick={addPage} style={{ margin: '6px', padding: '7px 0', background: '#1e3a5f', border: '1px dashed #3b82f6', borderRadius: 6, color: '#38bdf8', fontSize: 11, cursor: 'pointer', fontWeight: 600 }}>
//               + Add Page
//             </button>
//           </div>

//           {/* Canvas Area */}
//           <CanvasDropZone
//             onDrop={handleCanvasDrop}
//             onCanvasClick={(e) => {
//               if (e.button === 1 || e.altKey) {
//                 setIsPanning(true);
//                 setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
//                 e.preventDefault();
//               }
//             }}
//             onWheel={onWheel}
//             canvasRectRef={canvasRectRef}
//             style={styles.canvasArea}
//           >
//             <div
//               style={{
//                 transform: `translate(${pan.x}px,${pan.y}px)`,
//                 width: canvasSize.width * zoom,
//                 height: canvasSize.height * zoom,
//                 margin: '40px auto',
//                 backgroundColor: background.image ? 'transparent' : (background.color || '#ffffff'),
//                 backgroundImage: background.image ? `url(${background.image})` : gridPattern,
//                 backgroundSize: background.image ? 'cover' : 'auto',
//                 backgroundPosition: background.image ? 'center' : '0 0',
//                 backgroundRepeat: 'no-repeat',
//                 boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
//                 position: 'relative',
//                 flexShrink: 0,
//                 ...(canvasBorderType === 'outer' && canvasBorderWidth > 0 && {
//                   border: `${canvasBorderWidth}px ${canvasBorderStyle} ${canvasBorderColor}`,
//                   borderRadius: `${canvasBorderRadius}px`,
//                 }),
//                 ...(canvasBorderType === 'inner' && canvasBorderWidth > 0 && {
//                   boxShadow: `inset 0 0 0 ${canvasBorderWidth}px ${canvasBorderColor}`,
//                   borderRadius: `${canvasBorderRadius}px`,
//                 }),
//                 padding: canvasBorderType === 'inner' && canvasBorderPadding > 0 ? `${canvasBorderPadding}px` : '0px',
//               }}
//               onMouseDown={(e) => { if (e.target === e.currentTarget) { setSelectedId(null); setEditingId(null); } }}
//             >
//               {elements
//                 .filter((el) => el.visible !== false)
//                 .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                 .map((el) => (
//                   <CanvasElement
//                     key={el.id}
//                     element={el}
//                     isSelected={selectedId === el.id}
//                     isHighlighted={highlightedIds.has(el.id)}
//                     zoom={zoom}
//                     onSelect={setSelectedId}
//                     onDragStart={onDragStart}
//                     onResizeStart={onResizeStart}
//                     onDoubleClick={(id, content) => { setEditingId(id); setEditContent(resolveDisplayText({ content })); }}
//                     editingId={editingId}
//                     editContent={editContent}
//                     setEditContent={setEditContent}
//                     onEditBlur={() => {
//                       if (editingId) { 
//                         const el = elements.find(e => e.id === editingId);
//                         if (el && !el.isPlaceholder) {
//                           updateElementAndSave(editingId, { content: editContent });
//                         }
//                         setEditingId(null);
//                       }
//                     }}
//                   />
//                 ))}
//             </div>
//             <div style={styles.canvasInfo}>
//               {canvasSize.width}×{canvasSize.height} · {Math.round(zoom * 100)}% · {elements.length} elements · Page {activePage + 1}/{pages.length}
//               {hoveredPlaceholder && (
//                 <span style={{ marginLeft: 8, color: '#f59e0b', fontWeight: 600 }}>● {getPlaceholderDisplay(hoveredPlaceholder)}</span>
//               )}
//               {showDummyData && (
//                 <span style={{ marginLeft: 8, color: '#10b981', fontWeight: 600 }}>● Dummy Data Active</span>
//               )}
//             </div>
//           </CanvasDropZone>

//           {/* Right Sidebar - Properties */}
//           <div style={styles.rightSidebar}>
//             <div style={styles.sidebarTabs}>
//               {['properties', 'canvas'].map((tab) => (
//                 <button
//                   key={tab}
//                   style={{ ...styles.sidebarTab, background: rightPanelTab === tab ? '#fff' : 'transparent', color: rightPanelTab === tab ? '#3b82f6' : '#64748b' }}
//                   onClick={() => setRightPanelTab(tab)}
//                 >
//                   {tab.charAt(0).toUpperCase() + tab.slice(1)}
//                 </button>
//               ))}
//             </div>
//             <div style={styles.sidebarContent}>
//               {rightPanelTab === 'properties' && !selectedElement && (
//                 <div style={styles.noSelection}>
//                   <div style={{ fontSize: 48, marginBottom: 16 }}>⊡</div>
//                   <p>Select an element to edit its properties</p>
//                 </div>
//               )}

//               {rightPanelTab === 'properties' && selectedElement && (
//                 <div>
//                   <div style={styles.propertyHeader}>
//                     <span style={styles.propertyType}>
//                       {selectedElement.type}
//                       {selectedElement.isPlaceholder && isPlaceholderTag(selectedElement.content) && ' · placeholder'}
//                     </span>
//                     <div>
//                       <button style={styles.propertyIconBtn} onClick={() => duplicateElement(selectedElement)} title="Duplicate">⧉</button>
//                       <button style={styles.propertyIconBtn} onClick={() => deleteElement(selectedId)} title="Delete">🗑</button>
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Position & Size</div>
//                     <div style={styles.propGrid}>
//                       {[['X', 'x'], ['Y', 'y'], ['W', 'width'], ['H', 'height']].map(([label, key]) => (
//                         <React.Fragment key={key}>
//                           <label>{label}</label>
//                           <input type="number" value={Math.round(selectedElement[key] || 0)} onChange={(e) => updateElementAndSave(selectedId, { [key]: Number(e.target.value) })} style={styles.propertyInput} />
//                         </React.Fragment>
//                       ))}
//                     </div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Rotation: {selectedElement.rotation || 0}°</div>
//                       <input type="range" min="-180" max="180" value={selectedElement.rotation || 0} onChange={(e) => updateElement(selectedId, { rotation: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Opacity: {Math.round((selectedElement.opacity ?? 1) * 100)}%</div>
//                       <input type="range" min="0" max="100" value={(selectedElement.opacity ?? 1) * 100} onChange={(e) => updateElement(selectedId, { opacity: Number(e.target.value) / 100 })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Align</div>
//                     <div style={styles.alignGrid}>
//                       {[['left', 'Left'], ['centerH', 'Center H'], ['right', 'Right'], ['top', 'Top'], ['centerV', 'Center V'], ['bottom', 'Bottom']].map(([type, label]) => (
//                         <button key={type} style={styles.alignBtn} onClick={() => alignElement(selectedId, type)} title={label}>{label}</button>
//                       ))}
//                     </div>
//                   </div>

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Layer Order</div>
//                     <div style={styles.layerOrderGrid}>
//                       <button style={styles.layerOrderBtn} onClick={() => bringToFront(selectedId)}>Bring to Front</button>
//                       <button style={styles.layerOrderBtn} onClick={() => updateElementAndSave(selectedId, { zIndex: (selectedElement.zIndex || 0) + 1 })}>Move Forward</button>
//                       <button style={styles.layerOrderBtn} onClick={() => updateElementAndSave(selectedId, { zIndex: Math.max(0, (selectedElement.zIndex || 0) - 1) })}>Move Backward</button>
//                       <button style={styles.layerOrderBtn} onClick={() => sendToBack(selectedId)}>Send to Back</button>
//                     </div>
//                   </div>

//                   {selectedElement.type === 'text' && (
//                     <>
//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Typography</div>
//                         <div style={styles.propLabel}>Font Family</div>
//                         <select value={selectedElement.fontFamily || 'Arial'} onChange={(e) => updateElementAndSave(selectedId, { fontFamily: e.target.value })} style={styles.propertySelect}>
//                           {allFontFamilies.map((f) => <option key={f} value={f}>{f}</option>)}
//                         </select>
//                         <div style={styles.propGrid}>
//                           <label>Size</label>
//                           <input type="number" value={selectedElement.fontSize || 16} onChange={(e) => updateElementAndSave(selectedId, { fontSize: Number(e.target.value) })} style={styles.propertyInput} />
//                           <label>Weight</label>
//                           <select value={selectedElement.fontWeight || '400'} onChange={(e) => updateElementAndSave(selectedId, { fontWeight: e.target.value })} style={styles.propertySelect}>
//                             {FONT_WEIGHTS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}
//                           </select>
//                         </div>
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.fontColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { fontColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Text Align</div>
//                         <div style={styles.alignGrid}>
//                           {TEXT_ALIGNS.map((a) => (
//                             <button key={a.value} style={{ ...styles.alignBtn, background: selectedElement.textAlign === a.value ? '#3b82f6' : '#f1f5f9', color: selectedElement.textAlign === a.value ? '#fff' : '#475569' }} onClick={() => updateElementAndSave(selectedId, { textAlign: a.value })}>
//                               {a.icon} {a.label}
//                             </button>
//                           ))}
//                         </div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Line Height: {selectedElement.lineHeight || 1.4}</div>
//                           <input type="range" min="0.8" max="2.5" step="0.1" value={selectedElement.lineHeight || 1.4} onChange={(e) => updateElement(selectedId, { lineHeight: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Letter Spacing: {selectedElement.letterSpacing || 0}px</div>
//                           <input type="range" min="-2" max="5" step="0.5" value={selectedElement.letterSpacing || 0} onChange={(e) => updateElement(selectedId, { letterSpacing: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Background</div>
//                         <div style={styles.propLabel}>Background Color</div>
//                         <input type="color" value={selectedElement.backgroundColor || '#ffffff'} onChange={(e) => updateElementAndSave(selectedId, { backgroundColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Padding</div>
//                         <div style={styles.propGrid}>
//                           {[['Top', 'paddingTop'], ['Right', 'paddingRight'], ['Bottom', 'paddingBottom'], ['Left', 'paddingLeft']].map(([label, key]) => (
//                             <React.Fragment key={key}>
//                               <label>{label}</label>
//                               <input type="number" value={selectedElement[key] || 0} onChange={(e) => updateElementAndSave(selectedId, { [key]: Number(e.target.value) })} style={styles.propertyInput} />
//                             </React.Fragment>
//                           ))}
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Border</div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Width: {selectedElement.borderWidth || 0}px</div>
//                           <input type="range" min="0" max="10" value={selectedElement.borderWidth || 0} onChange={(e) => updateElement(selectedId, { borderWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                         {selectedElement.borderWidth > 0 && (
//                           <>
//                             <div style={styles.propLabel}>Color</div>
//                             <input type="color" value={selectedElement.borderColor || '#cccccc'} onChange={(e) => updateElementAndSave(selectedId, { borderColor: e.target.value })} style={styles.colorPickerSmall} />
//                             <div style={styles.propLabel}>Style</div>
//                             <select value={selectedElement.borderStyle || 'solid'} onChange={(e) => updateElementAndSave(selectedId, { borderStyle: e.target.value })} style={styles.propertySelect}>
//                               {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                             </select>
//                           </>
//                         )}
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Radius: {selectedElement.borderRadius || 0}px</div>
//                           <input type="range" min="0" max="50" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Shadow</div>
//                         {[['shadowX', 'X Offset'], ['shadowY', 'Y Offset'], ['shadowBlur', 'Blur']].map(([key, label]) => (
//                           <div key={key} style={{ marginBottom: 12 }}>
//                             <div style={styles.propLabel}>{label}: {selectedElement[key] || 0}px</div>
//                             <input type="range" min={key === 'shadowBlur' ? 0 : -20} max={key === 'shadowBlur' ? 30 : 20} value={selectedElement[key] || 0} onChange={(e) => updateElement(selectedId, { [key]: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                           </div>
//                         ))}
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.shadowColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { shadowColor: e.target.value })} style={styles.colorPickerSmall} />
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Content</div>
//                         <textarea
//                           value={selectedElement.isPlaceholder ? getPlaceholderDisplay(selectedElement.content) : (selectedElement.content || '')}
//                           onChange={(e) => {
//                             if (!selectedElement.isPlaceholder) {
//                               updateElement(selectedId, { content: e.target.value });
//                             }
//                           }}
//                           onBlur={() => pushHistory(pagesRef.current)}
//                           rows={4}
//                           style={styles.textarea}
//                           disabled={selectedElement.isPlaceholder}
//                           placeholder={selectedElement.isPlaceholder ? "Placeholder - will be filled with data" : "Enter text..."}
//                         />
//                         <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginTop: 8 }}>
//                           <input type="checkbox" checked={selectedElement.isPlaceholder || false} onChange={(e) => updateElementAndSave(selectedId, { isPlaceholder: e.target.checked })} />
//                           Is Placeholder (filled from resume data)
//                         </label>
//                         {selectedElement.isPlaceholder && (
//                           <div style={{ fontSize: 10, color: '#64748b', marginTop: 4 }}>
//                             ℹ️ This will be replaced with actual resume data
//                           </div>
//                         )}
//                       </div>
//                     </>
//                   )}

//                   {selectedElement.type === 'shape' && (
//                     <>
//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Fill & Stroke</div>
//                         <div style={styles.propLabel}>Fill Color</div>
//                         <input type="color" value={selectedElement.fillColor || '#3b82f6'} onChange={(e) => updateElementAndSave(selectedId, { fillColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Stroke Color</div>
//                         <input type="color" value={selectedElement.strokeColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { strokeColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Stroke Width: {selectedElement.strokeWidth || 0}px</div>
//                           <input type="range" min="0" max="10" value={selectedElement.strokeWidth || 0} onChange={(e) => updateElement(selectedId, { strokeWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                         <div style={{ marginBottom: 12 }}>
//                           <div style={styles.propLabel}>Border Radius: {selectedElement.borderRadius || 0}px</div>
//                           <input type="range" min="0" max="200" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                         </div>
//                       </div>

//                       <div style={styles.propSection}>
//                         <div style={styles.propSectionTitle}>Shadow</div>
//                         {[['shadowX', 'X Offset'], ['shadowY', 'Y Offset'], ['shadowBlur', 'Blur']].map(([key, label]) => (
//                           <div key={key} style={{ marginBottom: 12 }}>
//                             <div style={styles.propLabel}>{label}: {selectedElement[key] || 0}px</div>
//                             <input type="range" min={key === 'shadowBlur' ? 0 : -20} max={key === 'shadowBlur' ? 30 : 20} value={selectedElement[key] || 0} onChange={(e) => updateElement(selectedId, { [key]: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                           </div>
//                         ))}
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.shadowColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { shadowColor: e.target.value })} style={styles.colorPickerSmall} />
//                       </div>
//                     </>
//                   )}

//                   {selectedElement.type === 'line' && (
//                     <div style={styles.propSection}>
//                       <div style={styles.propSectionTitle}>Line</div>
//                       <div style={styles.propLabel}>Color</div>
//                       <input type="color" value={selectedElement.strokeColor || '#cbd5e1'} onChange={(e) => updateElementAndSave(selectedId, { strokeColor: e.target.value })} style={styles.colorPickerSmall} />
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Thickness: {selectedElement.strokeWidth || 2}px</div>
//                         <input type="range" min="1" max="10" value={selectedElement.strokeWidth || 2} onChange={(e) => updateElement(selectedId, { strokeWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                       <div style={styles.propLabel}>Style</div>
//                       <select value={selectedElement.borderStyle || 'solid'} onChange={(e) => updateElementAndSave(selectedId, { borderStyle: e.target.value })} style={styles.propertySelect}>
//                         {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                       </select>
//                     </div>
//                   )}

//                   {selectedElement.type === 'image' && (
//                     <div style={styles.propSection}>
//                       <div style={styles.propSectionTitle}>Image</div>
//                       <label style={{ ...styles.uploadLabel, marginBottom: 12 }}>
//                         📁 Choose File
//                         <input type="file" accept="image/*" hidden onChange={(e) => {
//                           const file = e.target.files[0];
//                           if (file) { const r = new FileReader(); r.onload = (ev) => updateElementAndSave(selectedId, { imageSrc: ev.target.result }); r.readAsDataURL(file); }
//                         }} />
//                       </label>
//                       <div style={styles.propLabel}>Object Fit</div>
//                       <select value={selectedElement.objectFit || 'contain'} onChange={(e) => updateElementAndSave(selectedId, { objectFit: e.target.value })} style={styles.propertySelect}>
//                         <option value="contain">Contain</option>
//                         <option value="cover">Cover</option>
//                         <option value="fill">Fill</option>
//                         <option value="scale-down">Scale Down</option>
//                       </select>
//                       <div style={{ marginBottom: 12 }}>
//                         <div style={styles.propLabel}>Border Radius: {selectedElement.borderRadius || 0}px</div>
//                         <input type="range" min="0" max="200" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                       </div>
//                     </div>
//                   )}

//                   <div style={styles.propSection}>
//                     <div style={styles.propSectionTitle}>Border</div>
//                     <div style={{ marginBottom: 12 }}>
//                       <div style={styles.propLabel}>Width: {selectedElement.borderWidth || 0}px</div>
//                       <input type="range" min="0" max="10" value={selectedElement.borderWidth || 0} onChange={(e) => updateElement(selectedId, { borderWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
//                     </div>
//                     {selectedElement.borderWidth > 0 && (
//                       <>
//                         <div style={styles.propLabel}>Color</div>
//                         <input type="color" value={selectedElement.borderColor || '#cccccc'} onChange={(e) => updateElementAndSave(selectedId, { borderColor: e.target.value })} style={styles.colorPickerSmall} />
//                         <div style={styles.propLabel}>Style</div>
//                         <select value={selectedElement.borderStyle || 'solid'} onChange={(e) => updateElementAndSave(selectedId, { borderStyle: e.target.value })} style={styles.propertySelect}>
//                           {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                         </select>
//                       </>
//                     )}
//                   </div>
//                 </div>
//               )}

//               {rightPanelTab === 'canvas' && (
//                 <div>
//                   <div style={styles.sectionTitle}>Page Size</div>
//                   <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 8, marginBottom: 16 }}>
//                     {Object.keys(PAGE_SIZES).map((key) => (
//                       <button key={key} style={{ padding: '8px', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 12, fontWeight: 500, background: canvasSize.width === PAGE_SIZES[key].width ? '#3b82f6' : '#f1f5f9', color: canvasSize.width === PAGE_SIZES[key].width ? '#fff' : '#475569' }} onClick={() => setCanvasSize(PAGE_SIZES[key])}>
//                         {PAGE_SIZES[key].label}
//                       </button>
//                     ))}
//                   </div>
//                   <div style={styles.propGrid}>
//                     <label>Width</label>
//                     <input type="number" value={canvasSize.width} onChange={(e) => setCanvasSize((s) => ({ ...s, width: Number(e.target.value) }))} style={styles.propertyInput} />
//                     <label>Height</label>
//                     <input type="number" value={canvasSize.height} onChange={(e) => setCanvasSize((s) => ({ ...s, height: Number(e.target.value) }))} style={styles.propertyInput} />
//                   </div>

//                   {/* Canvas Border Styling */}
//                   <div style={styles.sectionTitle}>Canvas Border Style</div>
                  
//                   <div style={styles.propLabel}>Border Type</div>
//                   <select 
//                     value={canvasBorderType} 
//                     onChange={(e) => setCanvasBorderType(e.target.value)} 
//                     style={styles.propertySelect}
//                   >
//                     <option value="outer">Outer Border</option>
//                     <option value="inner">Inner Border</option>
//                   </select>
                  
//                   <div style={styles.propGrid}>
//                     <label>Border Width</label>
//                     <input 
//                       type="number" 
//                       value={canvasBorderWidth} 
//                       onChange={(e) => setCanvasBorderWidth(Number(e.target.value))} 
//                       style={styles.propertyInput} 
//                       min="0" 
//                       max="20"
//                     />
//                   </div>
                  
//                   {canvasBorderWidth > 0 && (
//                     <>
//                       <div style={styles.propGrid}>
//                         <label>Border Color</label>
//                         <input 
//                           type="color" 
//                           value={canvasBorderColor} 
//                           onChange={(e) => setCanvasBorderColor(e.target.value)} 
//                           style={styles.colorPickerSmall} 
//                         />
//                       </div>
//                       <div style={styles.propGrid}>
//                         <label>Border Style</label>
//                         <select 
//                           value={canvasBorderStyle} 
//                           onChange={(e) => setCanvasBorderStyle(e.target.value)} 
//                           style={styles.propertySelect}
//                         >
//                           {BORDER_STYLES.map((s) => <option key={s} value={s}>{s}</option>)}
//                         </select>
//                       </div>
//                       <div style={styles.propGrid}>
//                         <label>Border Radius</label>
//                         <input 
//                           type="number" 
//                           value={canvasBorderRadius} 
//                           onChange={(e) => setCanvasBorderRadius(Number(e.target.value))} 
//                           style={styles.propertyInput} 
//                           min="0" 
//                           max="100"
//                         />
//                       </div>
                      
//                       {canvasBorderType === 'inner' && (
//                         <>
//                           <div style={styles.propLabel}>Inner Spacing (Padding)</div>
//                           <div style={styles.propGrid}>
//                             <label>Padding</label>
//                             <input 
//                               type="number" 
//                               value={canvasBorderPadding} 
//                               onChange={(e) => setCanvasBorderPadding(Number(e.target.value))} 
//                               style={styles.propertyInput} 
//                               min="0"
//                               max="50"
//                             />
//                           </div>
//                           <div style={{ fontSize: 11, color: '#64748b', marginBottom: 12 }}>
//                             Adds spacing between inner border and content
//                           </div>
//                         </>
//                       )}
//                     </>
//                   )}
                  
//                   <button 
//                     style={{ ...styles.resetBtn, marginTop: 8, background: '#ef4444', color: '#fff' }}
//                     onClick={() => {
//                       setCanvasBorderWidth(0);
//                       setCanvasBorderColor('#cccccc');
//                       setCanvasBorderStyle('solid');
//                       setCanvasBorderRadius(0);
//                       setCanvasBorderType('outer');
//                       setCanvasBorderPadding(0);
//                     }}
//                   >
//                     Remove Canvas Border
//                   </button>

//                   <div style={styles.sectionTitle}>Pages ({pages.length})</div>
//                   <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginBottom: 16 }}>
//                     {pages.map((pg, i) => (
//                       <div key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '8px 10px', background: activePage === i ? '#eff6ff' : '#f8fafc', borderRadius: 8, border: activePage === i ? '1px solid #3b82f6' : '1px solid #e2e8f0', cursor: 'pointer' }} onClick={() => { setActivePage(i); activePageRef.current = i; setSelectedId(null); }}>
//                         <span style={{ fontSize: 13 }}>📄</span>
//                         <span style={{ flex: 1, fontSize: 12, color: activePage === i ? '#1d4ed8' : '#334155', fontWeight: activePage === i ? 600 : 400 }}>Page {i + 1} · {pg.length} elements</span>
//                         <button onClick={(e) => { e.stopPropagation(); duplicatePage(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#64748b' }}>⧉</button>
//                         <button onClick={(e) => { e.stopPropagation(); deletePage(i); }} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#ef4444' }}>🗑</button>
//                       </div>
//                     ))}
//                     <button onClick={addPage} style={{ padding: '8px', background: '#f0f9ff', border: '1px dashed #3b82f6', borderRadius: 8, color: '#3b82f6', cursor: 'pointer', fontSize: 12, fontWeight: 600 }}>+ Add New Page</button>
//                   </div>

//                   <div style={styles.sectionTitle}>Grid Settings</div>
//                   <div style={styles.propGrid}>
//                     <label>Grid Size</label>
//                     <input type="number" value={gridSize} onChange={(e) => setGridSize(Number(e.target.value))} style={styles.propertyInput} />
//                   </div>
//                   <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
//                     <input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} />
//                     Show Grid
//                   </label>
//                   <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
//                     <input type="checkbox" checked={snapEnabled} onChange={(e) => setSnapEnabled(e.target.checked)} />
//                     Snap to Grid
//                   </label>

//                   <div style={styles.sectionTitle}>Export</div>
//                   <button style={styles.exportBtn} onClick={exportHTML}>📄 Export as HTML</button>
//                   <button style={styles.exportBtn} onClick={() => window.print()}>🖨️ Print / PDF</button>
//                 </div>
//               )}
//             </div>
//           </div>
//         </div>

//         <style>{`
//           @media print {
//             .top-toolbar, .left-sidebar, .right-sidebar, .page-panel { display: none !important; }
//             .canvas-area { padding: 0 !important; background: white !important; }
//           }
//           .no-scrollbar::-webkit-scrollbar {
//             display: none;
//           }
//           .no-scrollbar {
//             scrollbar-width: none;
//           }
//           textarea.no-scrollbar {
//             overflow: hidden !important;
//           }
//         `}</style>
//       </div>
//     </DndProvider>
//   );
// }

// const styles = {
//   app: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', fontFamily: 'system-ui, -apple-system, sans-serif' },
//   topToolbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', height: 56, background: '#1e293b', borderBottom: '1px solid #334155', flexShrink: 0 },
//   logoSection: { display: 'flex', alignItems: 'center', gap: 12 },
//   logo: { fontSize: 28, cursor: 'pointer', color: '#38bdf8' },
//   templateNameInput: { background: 'transparent', border: 'none', color: '#f1f5f9', fontSize: 14, fontWeight: 500, outline: 'none', width: 200 },
//   toolsSection: { display: 'flex', alignItems: 'center', gap: 4, background: '#0f172a', padding: '4px 8px', borderRadius: 8 },
//   actionsSection: { display: 'flex', gap: 8 },
//   iconBtn: { width: 32, height: 32, borderRadius: 6, border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' },
//   actionBtn: { padding: '6px 12px', borderRadius: 6, border: 'none', background: '#334155', color: '#f1f5f9', cursor: 'pointer', fontSize: 12, fontWeight: 500 },
//   divider: { width: 1, height: 24, background: '#334155', margin: '0 4px' },
//   zoomValue: { color: '#94a3b8', fontSize: 12, minWidth: 45, textAlign: 'center' },
//   mainContent: { display: 'flex', flex: 1, overflow: 'hidden' },
//   leftSidebar: { width: 260, background: '#f8fafc', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0 },
//   pagePanel: { width: 100, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' },
//   rightSidebar: { width: 300, background: '#ffffff', borderLeft: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto' },
//   sidebarTabs: { display: 'flex', borderBottom: '1px solid #e2e8f0', padding: '0 8px' },
//   sidebarTab: { flex: 1, padding: '10px 8px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12, fontWeight: 500, borderRadius: '8px 8px 0 0' },
//   sidebarContent: { flex: 1, overflowY: 'auto', padding: 16 },
//   sectionTitle: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '16px 0 8px', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' },
//   draggableGrid: { display: 'grid', gridTemplateColumns: '1fr', gap: 6, marginBottom: 8 },
//   canvasArea: { flex: 1, background: '#cbd5e1', overflow: 'auto', position: 'relative', cursor: 'default' },
//   canvasInfo: { position: 'fixed', bottom: 12, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.65)', color: '#fff', padding: '4px 14px', borderRadius: 20, fontSize: 11, pointerEvents: 'none', zIndex: 100 },
//   onCanvasBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 8, marginBottom: 12 },
//   layerControls: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12, fontSize: 12, color: '#64748b' },
//   clearBtn: { padding: '4px 8px', background: '#fee2e2', border: 'none', borderRadius: 4, color: '#ef4444', cursor: 'pointer', fontSize: 10 },
//   layerItem: { display: 'flex', alignItems: 'center', gap: 8, padding: '8px', borderRadius: 6, marginBottom: 4, cursor: 'pointer', transition: 'all 0.15s' },
//   layerIcon: { fontSize: 14, width: 24 },
//   layerName: { flex: 1, fontSize: 12, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
//   layerBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, opacity: 0.6, padding: '2px 4px' },
//   propertyHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #e2e8f0' },
//   propertyType: { fontSize: 11, fontWeight: 600, color: '#64748b', textTransform: 'uppercase' },
//   propertyIconBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, padding: '4px' },
//   propertyInput: { width: '100%', padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, boxSizing: 'border-box' },
//   propertySelect: { width: '100%', padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, background: '#fff', marginBottom: 8 },
//   rangeInput: { width: '100%', margin: '4px 0 10px' },
//   colorPicker: { width: '100%', height: 40, border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', marginBottom: 12 },
//   colorPickerSmall: { width: '100%', height: 32, border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', marginBottom: 10 },
//   alignGrid: { display: 'grid', gridTemplateColumns: 'repeat(3,1fr)', gap: 4, marginBottom: 12 },
//   alignBtn: { padding: '6px', border: '1px solid #e2e8f0', borderRadius: 4, background: '#f8fafc', cursor: 'pointer', fontSize: 11 },
//   layerOrderGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 4, marginBottom: 12 },
//   layerOrderBtn: { padding: '6px', border: '1px solid #e2e8f0', borderRadius: 4, background: '#f8fafc', cursor: 'pointer', fontSize: 11 },
//   exportBtn: { width: '100%', padding: '10px', marginBottom: 8, background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 12 },
//   uploadLabel: { display: 'block', padding: '10px', background: '#eff6ff', border: '1px dashed #3b82f6', borderRadius: 8, textAlign: 'center', cursor: 'pointer', fontSize: 12, color: '#3b82f6', marginBottom: 8 },
//   resetBtn: { width: '100%', padding: '8px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 11, marginBottom: 16 },
//   themeBtn: { display: 'flex', alignItems: 'center', gap: 12, padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', width: '100%', marginBottom: 8 },
//   noSelection: { textAlign: 'center', padding: 60, color: '#94a3b8' },
//   propSection: { marginBottom: 20 },
//   propSectionTitle: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em', color: '#64748b', margin: '0 0 8px', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' },
//   propGrid: { display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 12px', alignItems: 'center', marginBottom: 12, fontSize: 12, color: '#475569' },
//   propLabel: { fontSize: 11, color: '#64748b', marginBottom: 2 },
//   textarea: { width: '100%', padding: '8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, resize: 'vertical', fontFamily: 'monospace', boxSizing: 'border-box' },
//   customFontSection: { marginBottom: 16 },
//   customFontLabel: { display: 'block', padding: '8px', background: '#f0f9ff', border: '1px dashed #3b82f6', borderRadius: 8, textAlign: 'center', cursor: 'pointer', fontSize: 12, color: '#3b82f6', marginBottom: 8 },
//   customFontList: { display: 'flex', flexWrap: 'wrap', gap: 4 },
//   customFontBadge: { padding: '2px 6px', background: '#e2e8f0', borderRadius: 4, fontSize: 10, color: '#475569' },
//   fontItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '6px 0', borderBottom: '1px solid #e2e8f0' },
//   fontApplyBtn: { padding: '2px 8px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer', fontSize: 10 },
// };

// export default TemplateBuilder;











// components/TemplateBuilder.jsx
import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import toast, { Toaster } from 'react-hot-toast';

const API_URL = 'http://localhost:8000';

// ─── Placeholder helpers ──────────────────────────────────────────────────────
const PLACEHOLDER_DISPLAY_MAP = {
  '{{name}}': 'Name',
  '{{title}}': 'Title',
  '{{contact}}': 'Contact',
  '{{professional_summary}}': 'Professional Summary',
  '{{skills}}': 'Skills',
  '{{experience}}': 'Experience',
  '{{education}}': 'Education',
  '{{projects}}': 'Projects',
  '{{certifications}}': 'Certifications',
  '{{languages}}': 'Languages',
  '{{content}}': 'Content',
  '{{section}}': 'Section',
  '{{preamble}}': 'Header',
};

const isPlaceholderTag = (s) =>
  typeof s === 'string' && s.startsWith('{{') && s.endsWith('}}');

const getPlaceholderDisplay = (content) => {
  if (!content || typeof content !== 'string') return content;
  if (isPlaceholderTag(content)) {
    return PLACEHOLDER_DISPLAY_MAP[content] || content.slice(2, -2).replace(/_/g, ' ');
  }
  return content;
};

function resolveDisplayText(el) {
  const raw = el.content || '';
  if (el.isPlaceholder && isPlaceholderTag(raw)) {
    return getPlaceholderDisplay(raw);
  }
  if (raw && !isPlaceholderTag(raw)) return raw;
  return getPlaceholderDisplay(raw) || '';
}

// ─── Constants ────────────────────────────────────────────────────────────────
const FONT_FAMILIES = [
  'Arial', 'Georgia', 'Times New Roman', 'Helvetica', 'Verdana',
  'Roboto', 'Open Sans', 'Lato', 'Montserrat', 'Poppins',
  'Playfair Display', 'Merriweather', 'Courier New', 'Inter',
];

const FONT_WEIGHTS = [
  { value: '100', label: 'Thin (100)' }, { value: '200', label: 'Extra Light (200)' },
  { value: '300', label: 'Light (300)' }, { value: '400', label: 'Regular (400)' },
  { value: '500', label: 'Medium (500)' }, { value: '600', label: 'Semi Bold (600)' },
  { value: '700', label: 'Bold (700)' }, { value: '800', label: 'Extra Bold (800)' },
  { value: '900', label: 'Black (900)' },
];

const TEXT_ALIGNS = [
  { value: 'left', label: 'Left', icon: '⬅️' },
  { value: 'center', label: 'Center', icon: '↔️' },
  { value: 'right', label: 'Right', icon: '➡️' },
  { value: 'justify', label: 'Justify', icon: '⬍' },
];

const BORDER_STYLES = ['solid', 'dashed', 'dotted', 'double', 'groove', 'ridge', 'inset', 'outset'];

const PAGE_SIZES = {
  A4: { width: 794, height: 1123, label: 'A4' },
  Letter: { width: 816, height: 1056, label: 'Letter' },
  Legal: { width: 816, height: 1404, label: 'Legal' },
  Square: { width: 800, height: 800, label: 'Square' },
};

const THEMES = [
  { name: 'Classic White', bg: '#ffffff', textColor: '#1e293b' },
  { name: 'Dark Professional', bg: '#1e293b', textColor: '#f1f5f9' },
  { name: 'Elegant Ivory', bg: '#fef3c7', textColor: '#78350f' },
  { name: 'Modern Teal', bg: '#f0fdfa', textColor: '#134e4a' },
  { name: 'Executive Blue', bg: '#0f172a', textColor: '#f8fafc' },
];

// Sidebar items
const SIDEBAR_ITEMS = [
  { group: 'Resume Fields', type: 'text', label: 'Name', placeholder: '{{name}}', defaultProps: { content: '{{name}}', isPlaceholder: true, fontSize: 16, fontWeight: '700', fontFamily: 'Georgia', width: 300, height: 48 } },
  { group: 'Resume Fields', type: 'text', label: 'Title', placeholder: '{{title}}', defaultProps: { content: '{{title}}', isPlaceholder: true, fontSize: 16, fontWeight: '500', fontFamily: 'Arial', width: 300, height: 36 } },
  { group: 'Resume Fields', type: 'text', label: 'Contact', placeholder: '{{contact}}', defaultProps: { content: '{{contact}}', isPlaceholder: true, fontSize: 14, fontWeight: '400', fontFamily: 'Arial', width: 400, height: 30 } },
  { group: 'Resume Fields', type: 'text', label: 'Summary', placeholder: '{{professional_summary}}', defaultProps: { content: '{{professional_summary}}', isPlaceholder: true, fontSize: 14, fontWeight: '400', fontFamily: 'Arial', width: 400, height: 100 } },
  { group: 'Resume Fields', type: 'text', label: 'Skills', placeholder: '{{skills}}', defaultProps: { content: '{{skills}}', isPlaceholder: true, fontSize: 14, fontWeight: '400', fontFamily: 'Arial', width: 300, height: 80 } },
  { group: 'Resume Fields', type: 'text', label: 'Experience', placeholder: '{{experience}}', defaultProps: { content: '{{experience}}', isPlaceholder: true, fontSize: 14, fontWeight: '400', fontFamily: 'Arial', width: 450, height: 200 } },
  { group: 'Resume Fields', type: 'text', label: 'Education', placeholder: '{{education}}', defaultProps: { content: '{{education}}', isPlaceholder: true, fontSize: 14, fontWeight: '400', fontFamily: 'Arial', width: 400, height: 100 } },
  { group: 'Resume Fields', type: 'text', label: 'Projects', placeholder: '{{projects}}', defaultProps: { content: '{{projects}}', isPlaceholder: true, fontSize: 14, fontWeight: '400', fontFamily: 'Arial', width: 400, height: 150 } },
  { group: 'Resume Fields', type: 'text', label: 'Certifications', placeholder: '{{certifications}}', defaultProps: { content: '{{certifications}}', isPlaceholder: true, fontSize: 14, fontWeight: '400', fontFamily: 'Arial', width: 300, height: 80 } },
  { group: 'Resume Fields', type: 'text', label: 'Languages', placeholder: '{{languages}}', defaultProps: { content: '{{languages}}', isPlaceholder: true, fontSize: 14, fontWeight: '400', fontFamily: 'Arial', width: 200, height: 60 } },
  
  { group: 'Text Elements', type: 'text', label: 'Heading 1', defaultProps: { content: 'Heading 1', fontSize: 32, fontWeight: '700', fontFamily: 'Georgia', width: 300, height: 50 } },
  { group: 'Text Elements', type: 'text', label: 'Heading 2', defaultProps: { content: 'Heading 2', fontSize: 24, fontWeight: '600', fontFamily: 'Georgia', width: 280, height: 42 } },
  { group: 'Text Elements', type: 'text', label: 'Body Text', defaultProps: { content: 'Lorem ipsum dolor sit amet...', fontSize: 14, fontWeight: '400', fontFamily: 'Arial', width: 350, height: 100 } },
  
  { group: 'Shapes', type: 'shape', label: 'Rectangle', defaultProps: { fillColor: '#3b82f6', width: 150, height: 100, borderRadius: 0 } },
  { group: 'Shapes', type: 'shape', label: 'Circle', defaultProps: { fillColor: '#ef4444', width: 100, height: 100, borderRadius: 50 } },
  
  { group: 'Lines', type: 'line', label: 'Horizontal Line', defaultProps: { strokeColor: '#cbd5e1', strokeWidth: 2, width: 300, height: 2 } },
  { group: 'Lines', type: 'line', label: 'Vertical Line', defaultProps: { strokeColor: '#cbd5e1', strokeWidth: 2, width: 2, height: 150 } },
  
  { group: 'Media', type: 'image', label: 'Image', defaultProps: { width: 150, height: 150, objectFit: 'contain' } },
];

// ─── Preview Modal ────────────────────────────────────────────────────────────
function PreviewModal({ pages, canvasSize, background, templateName, onClose }) {
  const renderEl = (el) => {
    if (el.visible === false) return null;
    const base = {
      position: 'absolute',
      left: el.x,
      top: el.y,
      width: el.width,
      height: el.height,
      transform: `rotate(${el.rotation || 0}deg)`,
      opacity: el.opacity ?? 1,
      zIndex: el.zIndex || 0,
      boxSizing: 'border-box',
    };

    if (el.type === 'text') {
      const text = resolveDisplayText(el);
      if (!text) return null;
      return (
        <div key={el.id} style={{
          ...base,
          fontFamily: el.fontFamily || 'Arial',
          fontSize: `${el.fontSize || 14}px`,
          fontWeight: el.fontWeight || '400',
          color: el.fontColor || '#000000',
          textAlign: el.textAlign || 'left',
          lineHeight: el.lineHeight || 1.5,
          whiteSpace: 'pre-wrap',
          wordBreak: 'break-word',
          overflow: 'hidden',
          padding: `${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px`,
        }}>
          {text}
        </div>
      );
    }

    if (el.type === 'shape') {
      const isTransparentFill = el.fillColor === 'transparent' || !el.fillColor;
      const hasStroke = el.strokeColor && el.strokeWidth > 0;
      
      if (isTransparentFill && hasStroke) {
        return (
          <div key={el.id} style={{
            ...base,
            backgroundColor: 'transparent',
            border: `${el.strokeWidth}px ${el.borderStyle || 'solid'} ${el.strokeColor}`,
            borderRadius: el.borderRadius || 0,
          }} />
        );
      }
      
      return (
        <div key={el.id} style={{
          ...base,
          backgroundColor: el.fillColor || '#3b82f6',
          borderRadius: el.borderRadius || 0,
          border: el.strokeWidth ? `${el.strokeWidth}px solid ${el.strokeColor || '#000'}` : 'none',
        }} />
      );
    }

    if (el.type === 'line') {
      return (
        <div key={el.id} style={{
          ...base,
          backgroundColor: el.strokeColor || '#cbd5e1',
        }} />
      );
    }

    if (el.type === 'image' && el.imageSrc) {
      return (
        <div key={el.id} style={{ ...base, overflow: 'hidden', borderRadius: el.borderRadius || 0 }}>
          <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: el.objectFit || 'contain' }} />
        </div>
      );
    }
    return null;
  };

  return (
    <div style={previewStyles.overlay} onClick={onClose}>
      <div style={previewStyles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={previewStyles.header}>
          <span style={{ fontSize: 20 }}>👁</span>
          <div style={{ flex: 1, marginLeft: 12 }}>
            <div style={{ color: '#f1f5f9', fontWeight: 700 }}>{templateName} — Preview</div>
          </div>
          <button onClick={onClose} style={previewStyles.closeBtn}>Close</button>
        </div>
        <div style={previewStyles.scrollArea}>
          {pages.map((pageElements, pi) => (
            <div key={pi} style={{
              width: canvasSize.width,
              minHeight: canvasSize.height,
              backgroundColor: background.color || '#ffffff',
              position: 'relative',
              margin: '0 auto 32px',
              boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
              overflow: 'hidden',
            }}>
              {[...pageElements].filter((el) => el.visible !== false).sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0)).map((el) => renderEl(el))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

const previewStyles = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.85)', zIndex: 99999, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 },
  modal: { background: '#0f172a', borderRadius: 16, width: '90vw', maxWidth: 900, maxHeight: '92vh', display: 'flex', flexDirection: 'column', overflow: 'hidden' },
  header: { display: 'flex', alignItems: 'center', padding: '14px 20px', borderBottom: '1px solid #1e293b', flexShrink: 0 },
  scrollArea: { flex: 1, overflowY: 'auto', background: '#e2e8f0', padding: '40px 24px' },
  closeBtn: { padding: '6px 14px', background: '#334155', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' },
};

// ─── Save Success Modal ───────────────────────────────────────────────────────
function SaveSuccessModal({ templateName, onClose, onGoGallery, onPreview }) {
  return (
    <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', zIndex: 99998, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div style={{ background: '#1e293b', borderRadius: 20, padding: 40, maxWidth: 440, width: '90%', textAlign: 'center' }}>
        <div style={{ fontSize: 56, marginBottom: 16 }}>🎉</div>
        <h2 style={{ color: '#f1f5f9', margin: '0 0 8px' }}>Template Saved!</h2>
        <p style={{ color: '#94a3b8', marginBottom: 28 }}><strong style={{ color: '#38bdf8' }}>{templateName}</strong> has been saved.</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <button onClick={onPreview} style={{ padding: '12px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600 }}>Preview</button>
          <button onClick={onGoGallery} style={{ padding: '12px', background: '#10b981', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontWeight: 600 }}>Go to Gallery</button>
          <button onClick={onClose} style={{ padding: '10px', background: 'transparent', color: '#64748b', border: '1px solid #334155', borderRadius: 10, cursor: 'pointer' }}>Continue Editing</button>
        </div>
      </div>
    </div>
  );
}

// ─── Draggable Sidebar Item ───────────────────────────────────────────────────
function DraggableItem({ item, isOnCanvas, onMouseEnter, onMouseLeave }) {
  const [{ isDragging }, drag] = useDrag(() => ({
    type: 'SIDEBAR_ELEMENT',
    item: { type: item.type, defaultProps: item.defaultProps, label: item.label },
    collect: (m) => ({ isDragging: !!m.isDragging() }),
  }), [item]);

  return (
    <div ref={drag} onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave} style={{
      padding: '8px 12px', borderRadius: 8, display: 'flex', alignItems: 'center', gap: 10, fontSize: 13,
      cursor: isDragging ? 'grabbing' : 'grab', opacity: isDragging ? 0.5 : 1,
      background: isOnCanvas ? '#f0f9ff' : '#f8fafc', border: isOnCanvas ? '1px solid #38bdf8' : '1px solid #e2e8f0', marginBottom: 6,
    }}>
      <span>{item.label}</span>
      {isOnCanvas && <span style={{ marginLeft: 'auto', background: '#38bdf8', color: '#fff', borderRadius: 10, fontSize: 9, padding: '2px 6px' }}>on canvas</span>}
    </div>
  );
}

// ─── Canvas Drop Zone ─────────────────────────────────────────────────────────
function CanvasDropZone({ children, onDrop, onCanvasClick, onWheel, canvasRectRef, style }) {
  const dropRef = useRef(null);
  const [, drop] = useDrop(() => ({
    accept: 'SIDEBAR_ELEMENT',
    drop: (item, monitor) => {
      const offset = monitor.getClientOffset();
      if (!offset || !dropRef.current) return;
      const rect = dropRef.current.getBoundingClientRect();
      if (canvasRectRef) canvasRectRef.current = rect;
      onDrop(item, offset.x - rect.left, offset.y - rect.top);
    },
  }), [onDrop]);

  return (
    <div ref={(el) => { dropRef.current = el; drop(el); if (canvasRectRef) canvasRectRef.current = el ? el.getBoundingClientRect() : null; }} 
         style={style} onMouseDown={onCanvasClick} onWheel={onWheel}>
      {children}
    </div>
  );
}

// ─── Resize Handles ───────────────────────────────────────────────────────────
function ResizeHandles({ onResizeStart }) {
  const handles = [
    { p: 'nw', s: { top: -4, left: -4, cursor: 'nw-resize' } },
    { p: 'n', s: { top: -4, left: '50%', transform: 'translateX(-50%)', cursor: 'n-resize' } },
    { p: 'ne', s: { top: -4, right: -4, cursor: 'ne-resize' } },
    { p: 'e', s: { top: '50%', right: -4, transform: 'translateY(-50%)', cursor: 'e-resize' } },
    { p: 'se', s: { bottom: -4, right: -4, cursor: 'se-resize' } },
    { p: 's', s: { bottom: -4, left: '50%', transform: 'translateX(-50%)', cursor: 's-resize' } },
    { p: 'sw', s: { bottom: -4, left: -4, cursor: 'sw-resize' } },
    { p: 'w', s: { top: '50%', left: -4, transform: 'translateY(-50%)', cursor: 'w-resize' } },
  ];
  return handles.map((h, i) => (
    <div key={i} style={{ position: 'absolute', width: 8, height: 8, background: '#3b82f6', border: '1.5px solid white', borderRadius: 2, zIndex: 10000, ...h.s }}
         onMouseDown={(e) => { e.stopPropagation(); e.preventDefault(); onResizeStart(e, h.p); }} />
  ));
}

// ─── Canvas Element ───────────────────────────────────────────────────────────
function CanvasElement({
  element, isSelected, isHighlighted, zoom, onSelect, onDragStart,
  onResizeStart, onDoubleClick, editingId, editContent, setEditContent, onEditBlur,
}) {
  const isPlaceholder = element.isPlaceholder && isPlaceholderTag(element.content);
  const displayText = resolveDisplayText(element);

  const baseStyle = {
    position: 'absolute',
    left: element.x * zoom,
    top: element.y * zoom,
    width: element.width * zoom,
    height: element.height * zoom,
    transform: `rotate(${element.rotation || 0}deg)`,
    zIndex: (element.zIndex || 0) + (isSelected ? 1000 : 0),
    opacity: element.opacity ?? 1,
    cursor: 'move',
    boxSizing: 'border-box',
  };

  if (element.type === 'text') {
    return (
      <div style={{
        ...baseStyle,
        fontFamily: element.fontFamily || 'Arial',
        fontSize: `${(element.fontSize || 14) * zoom}px`,
        fontWeight: element.fontWeight || '400',
        color: element.fontColor || '#000000',
        textAlign: element.textAlign || 'left',
        lineHeight: element.lineHeight || 1.4,
        backgroundColor: isPlaceholder ? 'rgba(56, 189, 248, 0.08)' : (element.backgroundColor || 'transparent'),
        padding: `${(element.paddingTop || 0) * zoom}px ${(element.paddingRight || 0) * zoom}px ${(element.paddingBottom || 0) * zoom}px ${(element.paddingLeft || 0) * zoom}px`,
        border: isPlaceholder ? `1px dashed #38bdf8` : (element.borderWidth ? `${element.borderWidth * zoom}px ${element.borderStyle || 'solid'} ${element.borderColor || '#ccc'}` : 'none'),
        borderRadius: (element.borderRadius || 0) * zoom,
        outline: isSelected ? '2px solid #3b82f6' : 'none',
        outlineOffset: '2px',
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        overflow: 'hidden',
        display: 'flex',
        alignItems: 'center',
      }}
      onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}
      onDoubleClick={() => onDoubleClick(element.id, element.content)}>
        {editingId === element.id ? (
          <textarea value={editContent} onChange={(e) => setEditContent(e.target.value)} onBlur={onEditBlur}
            onKeyDown={(e) => { if (e.key === 'Escape') onEditBlur(); }} autoFocus
            style={{ width: '100%', height: '100%', border: 'none', background: 'transparent', resize: 'none', font: 'inherit', outline: 'none', overflow: 'hidden' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', overflow: 'hidden' }}>{displayText}</div>
        )}
        {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
      </div>
    );
  }

  if (element.type === 'shape') {
    const isTransparentFill = element.fillColor === 'transparent' || !element.fillColor;
    const hasStroke = element.strokeColor && element.strokeWidth > 0;
    
    // For icons (transparent fill with stroke) - render as outline only (no black box!)
    if (isTransparentFill && hasStroke) {
      return (
        <div style={{
          ...baseStyle,
          backgroundColor: 'transparent',
          border: `${element.strokeWidth * zoom}px ${element.borderStyle || 'solid'} ${element.strokeColor}`,
          borderRadius: (element.borderRadius || 0) * zoom,
          outline: isSelected ? '2px solid #3b82f6' : 'none',
          outlineOffset: '2px',
        }}
        onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}>
          {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
        </div>
      );
    }
    
    // Regular filled shape
    return (
      <div style={{
        ...baseStyle,
        backgroundColor: element.fillColor || '#3b82f6',
        border: element.strokeWidth ? `${element.strokeWidth * zoom}px ${element.borderStyle || 'solid'} ${element.strokeColor || '#000'}` : 'none',
        borderRadius: (element.borderRadius || 0) * zoom,
        outline: isSelected ? '2px solid #3b82f6' : 'none',
        outlineOffset: '2px',
      }}
      onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}>
        {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
      </div>
    );
  }

  if (element.type === 'line') {
    return (
      <div style={{
        ...baseStyle,
        backgroundColor: element.strokeColor || '#cbd5e1',
        outline: isSelected ? '2px solid #3b82f6' : 'none',
        outlineOffset: '2px',
      }}
      onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}>
        {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
      </div>
    );
  }

  if (element.type === 'image') {
    return (
      <div style={{
        ...baseStyle,
        borderRadius: (element.borderRadius || 0) * zoom,
        overflow: 'hidden',
        outline: isSelected ? '2px solid #3b82f6' : 'none',
        outlineOffset: '2px',
        backgroundColor: element.backgroundColor || 'transparent',
      }}
      onMouseDown={(e) => { e.stopPropagation(); onSelect(element.id); onDragStart(e, element); }}>
        {element.imageSrc ? (
          <img src={element.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: element.objectFit || 'contain' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#f1f5f9', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', color: '#94a3b8' }}>🖼️</div>
        )}
        {isSelected && <ResizeHandles onResizeStart={(e, dir) => onResizeStart(e, element, dir)} />}
      </div>
    );
  }
  return null;
}

// ─── Page Thumbnail ───────────────────────────────────────────────────────────
function PageThumbnail({ page, pageIndex, isActive, canvasSize, background, onClick, onDuplicate, onDelete, totalPages }) {
  const scale = 80 / canvasSize.width;
  return (
    <div style={{ cursor: 'pointer', marginBottom: 8, position: 'relative' }} onClick={onClick}>
      <div style={{
        width: 80, height: 113, position: 'relative', overflow: 'hidden', borderRadius: 4,
        border: isActive ? '2px solid #3b82f6' : '2px solid transparent',
        background: background.color || '#ffffff',
        boxShadow: isActive ? '0 0 0 1px #3b82f6' : '0 2px 8px rgba(0,0,0,0.3)',
      }}>
        {page.slice(0, 30).map((el) => (
          <div key={el.id} style={{
            position: 'absolute',
            left: el.x * scale, top: el.y * scale,
            width: el.width * scale, height: el.height * scale,
            backgroundColor: el.type === 'text' ? '#94a3b8' : (el.fillColor || '#cbd5e1'),
            opacity: 0.5, borderRadius: (el.borderRadius || 0) * scale,
          }} />
        ))}
      </div>
      <div style={{ textAlign: 'center', marginTop: 4, fontSize: 9, color: isActive ? '#38bdf8' : '#94a3b8' }}>Page {pageIndex + 1}</div>
      {totalPages > 1 && (
        <div style={{ position: 'absolute', top: 2, right: 2, display: 'flex', gap: 2 }}>
          <button onClick={(e) => { e.stopPropagation(); onDuplicate(pageIndex); }} style={{ background: '#1e293b', border: 'none', borderRadius: 2, fontSize: 8, color: '#fff', cursor: 'pointer', padding: '2px 4px' }}>⧉</button>
          <button onClick={(e) => { e.stopPropagation(); onDelete(pageIndex); }} style={{ background: '#ef4444', border: 'none', borderRadius: 2, fontSize: 8, color: '#fff', cursor: 'pointer', padding: '2px 4px' }}>✕</button>
        </div>
      )}
    </div>
  );
}

// ─── Main Template Builder ────────────────────────────────────────────────────
function TemplateBuilder() {
  const navigate = useNavigate();
  const searchParams = new URLSearchParams(window.location.search);
  const mode = searchParams.get('mode');
  const templateId = searchParams.get('templateId');

  const [pages, setPages] = useState([[]]);
  const [originalPages, setOriginalPages] = useState([[]]);
  const [activePage, setActivePage] = useState(0);
  const [canvasSize, setCanvasSize] = useState({ width: 794, height: 1123 });
  const [background, setBackground] = useState({ color: '#ffffff', image: null });
  const [zoom, setZoom] = useState(0.6);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [showGrid, setShowGrid] = useState(false);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [gridSize, setGridSize] = useState(10);
  const [selectedId, setSelectedId] = useState(null);
  const [editingId, setEditingId] = useState(null);
  const [editContent, setEditContent] = useState('');
  const [templateName, setTemplateName] = useState('My Template');
  const [dragging, setDragging] = useState(null);
  const [resizing, setResizing] = useState(null);
  const [isPanning, setIsPanning] = useState(false);
  const [panStart, setPanStart] = useState({ x: 0, y: 0 });
  const [activeTab, setActiveTab] = useState('elements');
  const [rightPanelTab, setRightPanelTab] = useState('properties');
  const [hoveredPlaceholder, setHoveredPlaceholder] = useState(null);
  const [showPreview, setShowPreview] = useState(false);
  const [previewPages, setPreviewPages] = useState(null);
  const [showSaveSuccess, setShowSaveSuccess] = useState(false);
  const [history, setHistory] = useState([[[]]]);
  const [historyIndex, setHistoryIndex] = useState(0);
  const [showDummyData, setShowDummyData] = useState(false);
  
  const [canvasBorderWidth, setCanvasBorderWidth] = useState(0);
  const [canvasBorderColor, setCanvasBorderColor] = useState('#cccccc');
  const [canvasBorderStyle, setCanvasBorderStyle] = useState('solid');
  const [canvasBorderRadius, setCanvasBorderRadius] = useState(0);
  const [canvasBorderType, setCanvasBorderType] = useState('outer');
  const [canvasBorderPadding, setCanvasBorderPadding] = useState(0);

  const pagesRef = useRef([[]]);
  const activePageRef = useRef(0);
  const zoomRef = useRef(zoom);
  const snapRef = useRef(snapEnabled);
  const gridSizeRef = useRef(gridSize);
  const canvasRectRef = useRef(null);

  useEffect(() => { pagesRef.current = pages; }, [pages]);
  useEffect(() => { activePageRef.current = activePage; }, [activePage]);
  useEffect(() => { zoomRef.current = zoom; }, [zoom]);
  useEffect(() => { snapRef.current = snapEnabled; }, [snapEnabled]);
  useEffect(() => { gridSizeRef.current = gridSize; }, [gridSize]);

  const elements = pages[activePage] || [];

  const pushHistory = useCallback((newPages) => {
    setHistory((prev) => {
      const trimmed = prev.slice(0, historyIndex + 1);
      return [...trimmed, JSON.parse(JSON.stringify(newPages))];
    });
    setHistoryIndex((prev) => prev + 1);
  }, [historyIndex]);

  const undo = useCallback(() => {
    if (historyIndex <= 0) return;
    const snapshot = history[historyIndex - 1];
    setPages(snapshot);
    pagesRef.current = snapshot;
    setHistoryIndex(historyIndex - 1);
  }, [history, historyIndex]);

  const redo = useCallback(() => {
    if (historyIndex >= history.length - 1) return;
    const snapshot = history[historyIndex + 1];
    setPages(snapshot);
    pagesRef.current = snapshot;
    setHistoryIndex(historyIndex + 1);
  }, [history, historyIndex]);

  // Load template
  useEffect(() => {
    if (mode === 'uploaded') {
      const raw = sessionStorage.getItem('extractedTemplate');
      if (!raw) { toast.error('No template data found'); return; }
      let data;
      try { data = JSON.parse(raw); } catch { toast.error('Corrupted template data'); return; }

      let initialPages;
      if (data.pages && Array.isArray(data.pages) && data.pages.length > 0) {
        initialPages = data.pages;
      } else if (data.elements && Array.isArray(data.elements)) {
        initialPages = [data.elements];
      } else {
        initialPages = [[]];
      }
      
      setPages(initialPages);
      setOriginalPages(JSON.parse(JSON.stringify(initialPages)));
      pagesRef.current = initialPages;
      setCanvasSize(data.canvasSize || { width: 794, height: 1123 });
      setBackground(data.background || { color: '#ffffff', image: null });
      setTemplateName(data.templateName || 'Uploaded Template');
      setActivePage(0);
      activePageRef.current = 0;
      setHistory([JSON.parse(JSON.stringify(initialPages))]);
      setHistoryIndex(0);
      toast.success(`Loaded ${initialPages.length} page(s)`);
    } else if (mode === 'new') {
      setPages([[]]);
      setOriginalPages([[]]);
      pagesRef.current = [[]];
      setTemplateName('New Template');
      setHistory([[[]]]);
      setHistoryIndex(0);
    } else if (templateId) {
      const raw = localStorage.getItem('tb_templates');
      if (raw) {
        try {
          const templates = JSON.parse(raw);
          const tpl = templates.find((t) => t.id === templateId);
          if (tpl) {
            const loadedPages = tpl.pages?.length > 0 ? tpl.pages : [tpl.elements || []];
            setPages(loadedPages);
            setOriginalPages(JSON.parse(JSON.stringify(loadedPages)));
            pagesRef.current = loadedPages;
            setCanvasSize(tpl.canvasSize || { width: 794, height: 1123 });
            setBackground(tpl.background || { color: '#ffffff', image: null });
            setTemplateName(tpl.name);
            setActivePage(0);
            setHistory([JSON.parse(JSON.stringify(loadedPages))]);
            setHistoryIndex(0);
            toast.success(`Loaded template with ${loadedPages.length} page(s)`);
          }
        } catch (e) { console.error(e); }
      }
    }
  }, [mode, templateId]);

  const toggleDummyData = useCallback(async () => {
    if (showDummyData) {
      // Restore original placeholders
      if (originalPages && originalPages.length > 0) {
        setPages(JSON.parse(JSON.stringify(originalPages)));
        pagesRef.current = JSON.parse(JSON.stringify(originalPages));
        toast.success('Placeholders restored');
      }
      setShowDummyData(false);
    } else {
      // Load dummy data
      const toastId = toast.loading('Loading dummy data...');
      try {
        const allElements = pagesRef.current.flat();
        const response = await fetch(`${API_URL}/api/preview-dummy`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ elements: allElements, templateName }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        if (data.success && Array.isArray(data.elements)) {
          let offset = 0;
          const filledPages = pagesRef.current.map((pg) => {
            const slice = data.elements.slice(offset, offset + pg.length);
            offset += pg.length;
            return slice;
          });
          setPages(filledPages);
          pagesRef.current = filledPages;
          toast.dismiss(toastId);
          toast.success('Dummy data loaded!');
          setShowDummyData(true);
        }
      } catch (e) {
        toast.dismiss(toastId);
        toast.error(`Failed: ${e.message}`);
      }
    }
  }, [showDummyData, originalPages, templateName]);

  const addPage = useCallback(() => {
    const newPages = [...pagesRef.current, []];
    setPages(newPages);
    pagesRef.current = newPages;
    if (!showDummyData) setOriginalPages(JSON.parse(JSON.stringify(newPages)));
    setActivePage(newPages.length - 1);
    pushHistory(newPages);
    toast.success(`Page ${newPages.length} added`);
  }, [pushHistory, showDummyData]);

  const deletePage = useCallback((idx) => {
    if (pagesRef.current.length <= 1) { toast.error('Cannot delete the only page'); return; }
    const newPages = pagesRef.current.filter((_, i) => i !== idx);
    setPages(newPages);
    pagesRef.current = newPages;
    if (!showDummyData) setOriginalPages(JSON.parse(JSON.stringify(newPages)));
    const nextPage = Math.min(activePage, newPages.length - 1);
    setActivePage(nextPage);
    setSelectedId(null);
    pushHistory(newPages);
    toast.success('Page deleted');
  }, [pushHistory, showDummyData, activePage]);

  const duplicatePage = useCallback((idx) => {
    const newPages = [...pagesRef.current];
    const clone = JSON.parse(JSON.stringify(newPages[idx])).map((el) => ({ ...el, id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 6)}` }));
    newPages.splice(idx + 1, 0, clone);
    setPages(newPages);
    pagesRef.current = newPages;
    if (!showDummyData) setOriginalPages(JSON.parse(JSON.stringify(newPages)));
    setActivePage(idx + 1);
    pushHistory(newPages);
    toast.success('Page duplicated');
  }, [pushHistory, showDummyData]);

  const addElementFromDrop = useCallback((type, defaultProps, pixelX, pixelY) => {
    const z = zoomRef.current;
    const gs = gridSizeRef.current;
    const snap = (v) => (snapRef.current ? Math.round(v / gs) * gs : v);
    const canvasX = snap(pixelX / z - (defaultProps.width || 100) / 2);
    const canvasY = snap(pixelY / z - (defaultProps.height || 50) / 2);
    const currentPage = pagesRef.current[activePageRef.current] || [];
    const maxZ = currentPage.reduce((m, el) => Math.max(m, el.zIndex || 0), 0);

    const newEl = {
      id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      type, x: Math.max(0, canvasX), y: Math.max(0, canvasY),
      width: defaultProps.width || 100, height: defaultProps.height || 50,
      zIndex: maxZ + 1, rotation: 0, opacity: 1, visible: true,
      ...defaultProps,
    };

    const newPages = pagesRef.current.map((pg, i) => i === activePageRef.current ? [...pg, newEl] : pg);
    setPages(newPages);
    pagesRef.current = newPages;
    if (!showDummyData) setOriginalPages(JSON.parse(JSON.stringify(newPages)));
    setSelectedId(newEl.id);
    pushHistory(newPages);
  }, [pushHistory, showDummyData]);

  const handleCanvasDrop = useCallback((item, pixelX, pixelY) => {
    addElementFromDrop(item.type, item.defaultProps, pixelX, pixelY);
    toast.success(`Added ${item.label}`);
  }, [addElementFromDrop]);

  const updateElement = useCallback((id, updates) => {
    setPages((prev) => {
      const next = prev.map((pg, i) => i === activePageRef.current ? pg.map((el) => el.id === id ? { ...el, ...updates } : el) : pg);
      pagesRef.current = next;
      if (!showDummyData) setOriginalPages(JSON.parse(JSON.stringify(next)));
      return next;
    });
  }, [showDummyData]);

  const updateElementAndSave = useCallback((id, updates) => {
    setPages((prev) => {
      const next = prev.map((pg, i) => i === activePageRef.current ? pg.map((el) => el.id === id ? { ...el, ...updates } : el) : pg);
      pagesRef.current = next;
      if (!showDummyData) setOriginalPages(JSON.parse(JSON.stringify(next)));
      pushHistory(next);
      return next;
    });
  }, [pushHistory, showDummyData]);

  const deleteElement = useCallback((id) => {
    setPages((prev) => {
      const next = prev.map((pg, i) => i === activePageRef.current ? pg.filter((el) => el.id !== id) : pg);
      pagesRef.current = next;
      if (!showDummyData) setOriginalPages(JSON.parse(JSON.stringify(next)));
      pushHistory(next);
      return next;
    });
    setSelectedId((s) => (s === id ? null : s));
  }, [pushHistory, showDummyData]);

  const duplicateElement = useCallback((element) => {
    const currentPage = pagesRef.current[activePageRef.current] || [];
    const maxZ = currentPage.reduce((m, el) => Math.max(m, el.zIndex || 0), 0);
    const newEl = { ...element, id: `el_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`, x: element.x + 20, y: element.y + 20, zIndex: maxZ + 1 };
    const newPages = pagesRef.current.map((pg, i) => i === activePageRef.current ? [...pg, newEl] : pg);
    setPages(newPages);
    pagesRef.current = newPages;
    if (!showDummyData) setOriginalPages(JSON.parse(JSON.stringify(newPages)));
    setSelectedId(newEl.id);
    pushHistory(newPages);
  }, [pushHistory, showDummyData]);

  const saveTemplate = useCallback(() => {
    const templates = JSON.parse(localStorage.getItem('tb_templates') || '[]');
    const newTemplate = {
      id: templateId || Date.now().toString(),
      name: templateName,
      pages: pagesRef.current,
      canvasSize, background,
      pageCount: pagesRef.current.length,
      createdAt: new Date().toISOString(),
    };
    const idx = templates.findIndex((t) => t.id === templateId);
    if (idx >= 0) templates[idx] = newTemplate;
    else templates.push(newTemplate);
    localStorage.setItem('tb_templates', JSON.stringify(templates));
    setShowSaveSuccess(true);
    toast.success('Template saved!');
  }, [templateName, canvasSize, background, templateId]);

  const exportHTML = useCallback(() => {
    const pagesHTML = pagesRef.current.map((pg) => {
      const elHTML = pg.map((el) => {
        if (el.type === 'text') return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;font-family:${el.fontFamily};font-size:${el.fontSize}px;color:${el.fontColor};">${resolveDisplayText(el)}</div>`;
        if (el.type === 'shape') return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background:${el.fillColor};border-radius:${el.borderRadius || 0}px;"></div>`;
        if (el.type === 'image' && el.imageSrc) return `<div style="position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;background-size:cover;background-image:url(${el.imageSrc});"></div>`;
        return '';
      }).join('');
      return `<div style="width:${canvasSize.width}px;min-height:${canvasSize.height}px;background:${background.color};position:relative;margin:40px auto;">${elHTML}</div>`;
    }).join('');
    const html = `<!DOCTYPE html><html><head><title>${templateName}</title></head><body style="margin:0;background:#e2e8f0">${pagesHTML}</body></html>`;
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${templateName}.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Exported as HTML');
  }, [templateName, canvasSize, background]);

  const handlePreview = useCallback(async () => {
    const toastId = toast.loading('Generating preview...');
    try {
      const allElements = pagesRef.current.flat();
      const response = await fetch(`${API_URL}/api/preview-dummy`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ elements: allElements, templateName }),
      });
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();
      if (data.success && Array.isArray(data.elements)) {
        let offset = 0;
        const filledPages = pagesRef.current.map((pg) => {
          const slice = data.elements.slice(offset, offset + pg.length);
          offset += pg.length;
          return slice;
        });
        setPreviewPages(filledPages);
        toast.dismiss(toastId);
        toast.success('Preview ready');
      }
    } catch (e) {
      toast.dismiss(toastId);
      toast.error(`Preview failed: ${e.message}`);
    }
    setShowPreview(true);
  }, [templateName]);

  const onDragStart = useCallback((e, element) => {
    if (element.locked) return;
    setDragging({ id: element.id, startX: e.clientX, startY: e.clientY, originalX: element.x, originalY: element.y });
  }, []);

  const onResizeStart = useCallback((e, element, direction) => {
    setResizing({ id: element.id, startX: e.clientX, startY: e.clientY, originalWidth: element.width, originalHeight: element.height, originalX: element.x, originalY: element.y, direction });
  }, []);

  const onWheel = useCallback((e) => {
    if (e.ctrlKey || e.metaKey) {
      e.preventDefault();
      setZoom((z) => Math.max(0.3, Math.min(2, z + (e.deltaY > 0 ? -0.05 : 0.05))));
    }
  }, []);

  useEffect(() => {
    const snap = (v, gs) => (snapRef.current ? Math.round(v / gs) * gs : v);
    const handleMouseMove = (e) => {
      const gs = gridSizeRef.current;
      const z = zoomRef.current;
      if (dragging) {
        updateElement(dragging.id, {
          x: snap(dragging.originalX + (e.clientX - dragging.startX) / z, gs),
          y: snap(dragging.originalY + (e.clientY - dragging.startY) / z, gs),
        });
      }
      if (resizing) {
        const dx = (e.clientX - resizing.startX) / z;
        const dy = (e.clientY - resizing.startY) / z;
        let nw = resizing.originalWidth, nh = resizing.originalHeight;
        let nx = resizing.originalX, ny = resizing.originalY;
        if (resizing.direction.includes('e')) nw = Math.max(20, resizing.originalWidth + dx);
        if (resizing.direction.includes('w')) { nw = Math.max(20, resizing.originalWidth - dx); nx = resizing.originalX + (resizing.originalWidth - nw); }
        if (resizing.direction.includes('s')) nh = Math.max(20, resizing.originalHeight + dy);
        if (resizing.direction.includes('n')) { nh = Math.max(20, resizing.originalHeight - dy); ny = resizing.originalY + (resizing.originalHeight - nh); }
        updateElement(resizing.id, { width: snap(nw, gs), height: snap(nh, gs), x: snap(nx, gs), y: snap(ny, gs) });
      }
      if (isPanning) {
        setPan({ x: e.clientX - panStart.x, y: e.clientY - panStart.y });
      }
    };
    const handleMouseUp = () => {
      if (dragging || resizing) pushHistory(pagesRef.current);
      setDragging(null);
      setResizing(null);
      setIsPanning(false);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseup', handleMouseUp);
    return () => { window.removeEventListener('mousemove', handleMouseMove); window.removeEventListener('mouseup', handleMouseUp); };
  }, [dragging, resizing, isPanning, panStart, updateElement, pushHistory]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if ((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') { e.preventDefault(); redo(); }
      if ((e.ctrlKey || e.metaKey) && e.key === 's') { e.preventDefault(); saveTemplate(); }
      if (e.key === 'Delete' && selectedId) deleteElement(selectedId);
      if (e.key === 'Escape') { setSelectedId(null); setEditingId(null); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [undo, redo, saveTemplate, selectedId, deleteElement]);

  const selectedElement = elements.find((el) => el.id === selectedId);
  const allPlaceholders = new Set(pages.flat().filter((el) => el.isPlaceholder && isPlaceholderTag(el.content)).map((el) => el.content));
  const gridPattern = showGrid ? `url("data:image/svg+xml,%3Csvg width='${gridSize * zoom}' height='${gridSize * zoom}' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M ${gridSize * zoom} 0 L 0 0 0 ${gridSize * zoom}' fill='none' stroke='rgba(56,189,248,0.15)' stroke-width='0.5'/%3E%3C/svg%3E")` : 'none';
  const groups = [...new Set(SIDEBAR_ITEMS.map((i) => i.group))];

  return (
    <DndProvider backend={HTML5Backend}>
      <div style={styles.app}>
        <Toaster position="bottom-right" />
        {showPreview && <PreviewModal pages={previewPages || pages} canvasSize={canvasSize} background={background} templateName={templateName} onClose={() => { setShowPreview(false); setPreviewPages(null); }} />}
        {showSaveSuccess && <SaveSuccessModal templateName={templateName} onClose={() => setShowSaveSuccess(false)} onGoGallery={() => { setShowSaveSuccess(false); navigate('/templates'); }} onPreview={() => { setShowSaveSuccess(false); handlePreview(); }} />}

        {/* Top Toolbar */}
        <div style={styles.topToolbar}>
          <div style={styles.logoSection}>
            <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
            <input value={templateName} onChange={(e) => setTemplateName(e.target.value)} style={styles.templateNameInput} />
          </div>
          <div style={styles.toolsSection}>
            <button style={styles.iconBtn} onClick={undo} title="Undo (Ctrl+Z)">↩</button>
            <button style={styles.iconBtn} onClick={redo} title="Redo (Ctrl+Y)">↪</button>
            <div style={styles.divider} />
            <button style={styles.iconBtn} onClick={() => setZoom((z) => Math.max(0.3, z - 0.1))}>−</button>
            <span style={styles.zoomValue}>{Math.round(zoom * 100)}%</span>
            <button style={styles.iconBtn} onClick={() => setZoom((z) => Math.min(2, z + 0.1))}>+</button>
            <button style={styles.iconBtn} onClick={() => { setZoom(0.6); setPan({ x: 0, y: 0 }); }}>⊡</button>
            <div style={styles.divider} />
            <button style={{ ...styles.iconBtn, background: showGrid ? '#3b82f6' : 'transparent', color: showGrid ? '#fff' : '#94a3b8' }} onClick={() => setShowGrid((v) => !v)}>⊞</button>
            <button style={{ ...styles.iconBtn, background: snapEnabled ? '#3b82f6' : 'transparent', color: snapEnabled ? '#fff' : '#94a3b8' }} onClick={() => setSnapEnabled((v) => !v)}>⊹</button>
            <div style={styles.divider} />
            <button style={{ ...styles.iconBtn, fontSize: 12, width: 'auto', padding: '0 8px' }} onClick={addPage}>+ Page</button>
            <span style={{ color: '#64748b', fontSize: 11 }}>{activePage + 1}/{pages.length}</span>
          </div>
          <div style={styles.actionsSection}>
            <button style={{ ...styles.actionBtn, background: showDummyData ? '#ef4444' : '#8b5cf6' }} onClick={toggleDummyData}>
              {showDummyData ? '👁 Hide Data' : '👁 View Data'}
            </button>
            <button style={styles.actionBtn} onClick={handlePreview}>🔍 Preview</button>
            <button style={styles.actionBtn} onClick={exportHTML}>📄 HTML</button>
            <button style={{ ...styles.actionBtn, background: '#10b981' }} onClick={saveTemplate}>💾 Save</button>
          </div>
        </div>

        {/* Main Content */}
        <div style={styles.mainContent}>
          {/* Left Sidebar */}
          <div style={styles.leftSidebar}>
            <div style={styles.sidebarTabs}>
              {['elements', 'layers', 'themes'].map((tab) => (
                <button key={tab} style={{ ...styles.sidebarTab, background: activeTab === tab ? '#fff' : 'transparent', color: activeTab === tab ? '#3b82f6' : '#64748b' }} onClick={() => setActiveTab(tab)}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
            <div style={styles.sidebarContent}>
              {activeTab === 'elements' && (
                <div>
                  {allPlaceholders.size > 0 && (
                    <div style={styles.onCanvasBanner}>
                      <span>🎯 {allPlaceholders.size} placeholder(s) on canvas</span>
                      <span style={{ fontSize: 10 }}>Hover to highlight</span>
                    </div>
                  )}
                  {groups.map((group) => (
                    <div key={group}>
                      <div style={styles.sectionTitle}>{group}</div>
                      {SIDEBAR_ITEMS.filter((i) => i.group === group).map((item) => (
                        <DraggableItem key={item.label} item={item} isOnCanvas={item.placeholder ? allPlaceholders.has(item.placeholder) : false}
                          onMouseEnter={() => item.placeholder && setHoveredPlaceholder(item.placeholder)} onMouseLeave={() => setHoveredPlaceholder(null)} />
                      ))}
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'layers' && (
                <div>
                  <div style={styles.layerControls}>
                    <span>{elements.length} elements · Page {activePage + 1}</span>
                    <button style={styles.clearBtn} onClick={() => { if (window.confirm('Clear this page?')) { const newPages = [...pagesRef.current]; newPages[activePage] = []; setPages(newPages); if (!showDummyData) setOriginalPages(JSON.parse(JSON.stringify(newPages))); pushHistory(newPages); } }}>Clear Page</button>
                  </div>
                  {[...elements].sort((a, b) => (b.zIndex || 0) - (a.zIndex || 0)).map((el) => (
                    <div key={el.id} style={{ ...styles.layerItem, background: selectedId === el.id ? '#eff6ff' : 'transparent', border: selectedId === el.id ? '1px solid #3b82f6' : '1px solid transparent' }} onClick={() => setSelectedId(el.id)}>
                      <span style={styles.layerIcon}>{el.type === 'text' ? 'T' : el.type === 'image' ? '🖼' : '◻'}</span>
                      <span style={styles.layerName}>{resolveDisplayText(el).slice(0, 20) || el.type}</span>
                      <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); updateElement(el.id, { visible: !el.visible }); }}>{el.visible !== false ? '👁' : '🙈'}</button>
                      <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); duplicateElement(el); }}>⧉</button>
                      <button style={styles.layerBtn} onClick={(e) => { e.stopPropagation(); deleteElement(el.id); }}>🗑</button>
                    </div>
                  ))}
                </div>
              )}

              {activeTab === 'themes' && (
                <div>
                  <div style={styles.sectionTitle}>Background</div>
                  <input type="color" value={background.color} onChange={(e) => setBackground({ ...background, color: e.target.value, image: null })} style={styles.colorPicker} />
                  <button style={styles.resetBtn} onClick={() => setBackground({ color: '#ffffff', image: null })}>Reset Background</button>
                  <div style={styles.sectionTitle}>Themes</div>
                  {THEMES.map((theme, i) => (
                    <button key={i} style={styles.themeBtn} onClick={() => setBackground({ color: theme.bg, image: null })}>
                      <span style={{ width: 20, height: 20, background: theme.bg, borderRadius: 4, border: '1px solid #ddd', display: 'inline-block', marginRight: 8 }} />
                      <span>{theme.name}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Page Panel */}
          <div style={styles.pagePanel}>
            <div style={{ padding: '8px 6px 4px', fontSize: 10, fontWeight: 600, color: '#64748b' }}>Pages</div>
            <div style={{ flex: 1, overflowY: 'auto', padding: '4px 6px' }}>
              {pages.map((pg, i) => (
                <PageThumbnail key={i} page={pg} pageIndex={i} isActive={activePage === i} canvasSize={canvasSize} background={background}
                  onClick={() => { setActivePage(i); setSelectedId(null); }} onDuplicate={duplicatePage} onDelete={deletePage} totalPages={pages.length} />
              ))}
            </div>
            <button onClick={addPage} style={{ margin: '6px', padding: '7px 0', background: '#1e3a5f', border: '1px dashed #3b82f6', borderRadius: 6, color: '#38bdf8', fontSize: 11, cursor: 'pointer' }}>+ Add Page</button>
          </div>

          {/* Canvas Area */}
          <CanvasDropZone onDrop={handleCanvasDrop} onCanvasClick={(e) => { if (e.button === 1 || e.altKey) { setIsPanning(true); setPanStart({ x: e.clientX - pan.x, y: e.clientY - pan.y }); e.preventDefault(); } }} onWheel={onWheel} canvasRectRef={canvasRectRef} style={styles.canvasArea}>
            <div style={{
              transform: `translate(${pan.x}px,${pan.y}px)`,
              width: canvasSize.width * zoom,
              height: canvasSize.height * zoom,
              margin: '40px auto',
              backgroundColor: background.color || '#ffffff',
              backgroundImage: background.image ? `url(${background.image})` : gridPattern,
              backgroundSize: background.image ? 'cover' : 'auto',
              position: 'relative',
              flexShrink: 0,
              boxShadow: '0 20px 40px rgba(0,0,0,0.2)',
              ...(canvasBorderType === 'outer' && canvasBorderWidth > 0 && { border: `${canvasBorderWidth}px ${canvasBorderStyle} ${canvasBorderColor}`, borderRadius: `${canvasBorderRadius}px` }),
              ...(canvasBorderType === 'inner' && canvasBorderWidth > 0 && { boxShadow: `inset 0 0 0 ${canvasBorderWidth}px ${canvasBorderColor}`, borderRadius: `${canvasBorderRadius}px` }),
              padding: canvasBorderType === 'inner' && canvasBorderPadding > 0 ? `${canvasBorderPadding}px` : '0px',
            }}
            onMouseDown={(e) => { if (e.target === e.currentTarget) { setSelectedId(null); setEditingId(null); } }}>
              {elements.filter((el) => el.visible !== false).sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0)).map((el) => (
                <CanvasElement key={el.id} element={el} isSelected={selectedId === el.id} isHighlighted={false} zoom={zoom}
                  onSelect={setSelectedId} onDragStart={onDragStart} onResizeStart={onResizeStart}
                  onDoubleClick={(id, content) => { setEditingId(id); setEditContent(resolveDisplayText({ content })); }}
                  editingId={editingId} editContent={editContent} setEditContent={setEditContent}
                  onEditBlur={() => { if (editingId) { const el = elements.find(e => e.id === editingId); if (el && !el.isPlaceholder) updateElementAndSave(editingId, { content: editContent }); setEditingId(null); } }} />
              ))}
            </div>
            <div style={styles.canvasInfo}>
              {canvasSize.width}×{canvasSize.height} · {Math.round(zoom * 100)}% · {elements.length} elements · Page {activePage + 1}/{pages.length}
              {showDummyData && <span style={{ marginLeft: 8, color: '#10b981' }}>● Dummy Data Active</span>}
            </div>
          </CanvasDropZone>

          {/* Right Sidebar */}
          <div style={styles.rightSidebar}>
            <div style={styles.sidebarTabs}>
              {['properties', 'canvas'].map((tab) => (
                <button key={tab} style={{ ...styles.sidebarTab, background: rightPanelTab === tab ? '#fff' : 'transparent', color: rightPanelTab === tab ? '#3b82f6' : '#64748b' }} onClick={() => setRightPanelTab(tab)}>
                  {tab.charAt(0).toUpperCase() + tab.slice(1)}
                </button>
              ))}
            </div>
            <div style={styles.sidebarContent}>
              {rightPanelTab === 'properties' && !selectedElement && (
                <div style={styles.noSelection}><div style={{ fontSize: 48 }}>⊡</div><p>Select an element to edit</p></div>
              )}
              {rightPanelTab === 'properties' && selectedElement && (
                <div>
                  <div style={styles.propertyHeader}>
                    <span>{selectedElement.type}{selectedElement.isPlaceholder && ' · placeholder'}</span>
                    <div><button onClick={() => duplicateElement(selectedElement)}>⧉</button><button onClick={() => deleteElement(selectedId)}>🗑</button></div>
                  </div>
                  <div style={styles.propSection}>
                    <div style={styles.propSectionTitle}>Position & Size</div>
                    <div style={styles.propGrid}>
                      {[['X', 'x'], ['Y', 'y'], ['W', 'width'], ['H', 'height']].map(([label, key]) => (
                        <React.Fragment key={key}><label>{label}</label><input type="number" value={Math.round(selectedElement[key] || 0)} onChange={(e) => updateElementAndSave(selectedId, { [key]: Number(e.target.value) })} style={styles.propertyInput} /></React.Fragment>
                      ))}
                    </div>
                  </div>
                  {selectedElement.type === 'text' && (
                    <>
                      <div style={styles.propSection}>
                        <div style={styles.propSectionTitle}>Typography</div>
                        <select value={selectedElement.fontFamily || 'Arial'} onChange={(e) => updateElementAndSave(selectedId, { fontFamily: e.target.value })} style={styles.propertySelect}>
                          {FONT_FAMILIES.map((f) => <option key={f} value={f}>{f}</option>)}
                        </select>
                        <div style={styles.propGrid}>
                          <label>Size</label><input type="number" value={selectedElement.fontSize || 14} onChange={(e) => updateElementAndSave(selectedId, { fontSize: Number(e.target.value) })} style={styles.propertyInput} />
                          <label>Weight</label><select value={selectedElement.fontWeight || '400'} onChange={(e) => updateElementAndSave(selectedId, { fontWeight: e.target.value })} style={styles.propertySelect}>{FONT_WEIGHTS.map((w) => <option key={w.value} value={w.value}>{w.label}</option>)}</select>
                        </div>
                        <div style={styles.propLabel}>Color</div>
                        <input type="color" value={selectedElement.fontColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { fontColor: e.target.value })} style={styles.colorPickerSmall} />
                      </div>
                      <div style={styles.propSection}>
                        <div style={styles.propSectionTitle}>Content</div>
                        <textarea value={selectedElement.isPlaceholder ? getPlaceholderDisplay(selectedElement.content) : (selectedElement.content || '')}
                          onChange={(e) => { if (!selectedElement.isPlaceholder) updateElement(selectedId, { content: e.target.value }); }}
                          onBlur={() => pushHistory(pagesRef.current)} rows={4} style={styles.textarea}
                          disabled={selectedElement.isPlaceholder} placeholder={selectedElement.isPlaceholder ? "Placeholder" : "Enter text..."} />
                        <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 13, marginTop: 8 }}>
                          <input type="checkbox" checked={selectedElement.isPlaceholder || false} onChange={(e) => updateElementAndSave(selectedId, { isPlaceholder: e.target.checked })} />
                          Is Placeholder
                        </label>
                      </div>
                    </>
                  )}
                  {selectedElement.type === 'shape' && (
                    <div style={styles.propSection}>
                      <div style={styles.propSectionTitle}>Fill & Stroke</div>
                      <div style={styles.propLabel}>Fill Color</div>
                      <input type="color" value={selectedElement.fillColor || '#3b82f6'} onChange={(e) => updateElementAndSave(selectedId, { fillColor: e.target.value })} style={styles.colorPickerSmall} />
                      <div style={styles.propLabel}>Stroke Color</div>
                      <input type="color" value={selectedElement.strokeColor || '#000000'} onChange={(e) => updateElementAndSave(selectedId, { strokeColor: e.target.value })} style={styles.colorPickerSmall} />
                      <div style={{ marginBottom: 12 }}>
                        <div style={styles.propLabel}>Stroke Width: {selectedElement.strokeWidth || 0}px</div>
                        <input type="range" min="0" max="10" value={selectedElement.strokeWidth || 0} onChange={(e) => updateElement(selectedId, { strokeWidth: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
                      </div>
                      <div style={{ marginBottom: 12 }}>
                        <div style={styles.propLabel}>Border Radius: {selectedElement.borderRadius || 0}px</div>
                        <input type="range" min="0" max="100" value={selectedElement.borderRadius || 0} onChange={(e) => updateElement(selectedId, { borderRadius: Number(e.target.value) })} onMouseUp={() => pushHistory(pagesRef.current)} style={styles.rangeInput} />
                      </div>
                    </div>
                  )}
                </div>
              )}
              {rightPanelTab === 'canvas' && (
                <div>
                  <div style={styles.sectionTitle}>Page Size</div>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2,1fr)', gap: 8, marginBottom: 16 }}>
                    {Object.keys(PAGE_SIZES).map((key) => (
                      <button key={key} style={{ padding: '8px', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 12, background: canvasSize.width === PAGE_SIZES[key].width ? '#3b82f6' : '#f1f5f9', color: canvasSize.width === PAGE_SIZES[key].width ? '#fff' : '#475569' }} onClick={() => setCanvasSize(PAGE_SIZES[key])}>
                        {PAGE_SIZES[key].label}
                      </button>
                    ))}
                  </div>
                  <div style={styles.sectionTitle}>Canvas Border</div>
                  <select value={canvasBorderType} onChange={(e) => setCanvasBorderType(e.target.value)} style={styles.propertySelect}>
                    <option value="outer">Outer Border</option>
                    <option value="inner">Inner Border</option>
                  </select>
                  <div style={styles.propGrid}>
                    <label>Width</label><input type="number" value={canvasBorderWidth} onChange={(e) => setCanvasBorderWidth(Number(e.target.value))} style={styles.propertyInput} min="0" max="20" />
                  </div>
                  {canvasBorderWidth > 0 && (
                    <>
                      <div style={styles.propGrid}><label>Color</label><input type="color" value={canvasBorderColor} onChange={(e) => setCanvasBorderColor(e.target.value)} style={styles.colorPickerSmall} /></div>
                      <div style={styles.propGrid}><label>Radius</label><input type="number" value={canvasBorderRadius} onChange={(e) => setCanvasBorderRadius(Number(e.target.value))} style={styles.propertyInput} min="0" max="100" /></div>
                      {canvasBorderType === 'inner' && (
                        <div style={styles.propGrid}><label>Padding</label><input type="number" value={canvasBorderPadding} onChange={(e) => setCanvasBorderPadding(Number(e.target.value))} style={styles.propertyInput} min="0" max="50" /></div>
                      )}
                    </>
                  )}
                  <button style={{ ...styles.resetBtn, marginTop: 8, background: '#ef4444', color: '#fff' }} onClick={() => { setCanvasBorderWidth(0); setCanvasBorderType('outer'); setCanvasBorderPadding(0); }}>Remove Border</button>
                  <div style={styles.sectionTitle}>Grid</div>
                  <div style={styles.propGrid}><label>Size</label><input type="number" value={gridSize} onChange={(e) => setGridSize(Number(e.target.value))} style={styles.propertyInput} /></div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}><input type="checkbox" checked={showGrid} onChange={(e) => setShowGrid(e.target.checked)} /> Show Grid</label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16 }}><input type="checkbox" checked={snapEnabled} onChange={(e) => setSnapEnabled(e.target.checked)} /> Snap to Grid</label>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </DndProvider>
  );
}

const styles = {
  app: { display: 'flex', flexDirection: 'column', height: '100vh', overflow: 'hidden', fontFamily: 'system-ui' },
  topToolbar: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '0 16px', height: 56, background: '#1e293b', borderBottom: '1px solid #334155', flexShrink: 0 },
  logoSection: { display: 'flex', alignItems: 'center', gap: 12 },
  logo: { fontSize: 28, cursor: 'pointer', color: '#38bdf8' },
  templateNameInput: { background: 'transparent', border: 'none', color: '#f1f5f9', fontSize: 14, fontWeight: 500, outline: 'none', width: 200 },
  toolsSection: { display: 'flex', alignItems: 'center', gap: 4, background: '#0f172a', padding: '4px 8px', borderRadius: 8 },
  actionsSection: { display: 'flex', gap: 8 },
  iconBtn: { width: 32, height: 32, borderRadius: 6, border: 'none', background: 'transparent', color: '#94a3b8', cursor: 'pointer', fontSize: 16, display: 'flex', alignItems: 'center', justifyContent: 'center' },
  actionBtn: { padding: '6px 12px', borderRadius: 6, border: 'none', background: '#334155', color: '#f1f5f9', cursor: 'pointer', fontSize: 12, fontWeight: 500 },
  divider: { width: 1, height: 24, background: '#334155', margin: '0 4px' },
  zoomValue: { color: '#94a3b8', fontSize: 12, minWidth: 45, textAlign: 'center' },
  mainContent: { display: 'flex', flex: 1, overflow: 'hidden' },
  leftSidebar: { width: 260, background: '#f8fafc', borderRight: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0 },
  pagePanel: { width: 100, background: '#1e293b', borderRight: '1px solid #334155', display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' },
  rightSidebar: { width: 300, background: '#ffffff', borderLeft: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', flexShrink: 0, overflowY: 'auto' },
  sidebarTabs: { display: 'flex', borderBottom: '1px solid #e2e8f0', padding: '0 8px' },
  sidebarTab: { flex: 1, padding: '10px 8px', border: 'none', background: 'transparent', cursor: 'pointer', fontSize: 12, fontWeight: 500, borderRadius: '8px 8px 0 0' },
  sidebarContent: { flex: 1, overflowY: 'auto', padding: 16 },
  sectionTitle: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#64748b', margin: '16px 0 8px', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' },
  canvasArea: { flex: 1, background: '#cbd5e1', overflow: 'auto', position: 'relative' },
  canvasInfo: { position: 'fixed', bottom: 12, left: '50%', transform: 'translateX(-50%)', background: 'rgba(0,0,0,0.65)', color: '#fff', padding: '4px 14px', borderRadius: 20, fontSize: 11, pointerEvents: 'none', zIndex: 100 },
  onCanvasBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 10px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 8, marginBottom: 12 },
  layerControls: { display: 'flex', justifyContent: 'space-between', marginBottom: 12, fontSize: 12 },
  clearBtn: { padding: '4px 8px', background: '#fee2e2', border: 'none', borderRadius: 4, color: '#ef4444', cursor: 'pointer', fontSize: 10 },
  layerItem: { display: 'flex', alignItems: 'center', gap: 8, padding: '8px', borderRadius: 6, marginBottom: 4, cursor: 'pointer' },
  layerIcon: { fontSize: 14, width: 24 },
  layerName: { flex: 1, fontSize: 12, color: '#334155', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' },
  layerBtn: { background: 'none', border: 'none', cursor: 'pointer', fontSize: 14, opacity: 0.6, padding: '2px 4px' },
  propertyHeader: { display: 'flex', justifyContent: 'space-between', marginBottom: 16, paddingBottom: 12, borderBottom: '1px solid #e2e8f0' },
  propertyInput: { width: '100%', padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12 },
  propertySelect: { width: '100%', padding: '6px 8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, marginBottom: 8 },
  rangeInput: { width: '100%', margin: '4px 0 10px' },
  colorPicker: { width: '100%', height: 40, border: '1px solid #e2e8f0', borderRadius: 8, marginBottom: 12 },
  colorPickerSmall: { width: '100%', height: 32, border: '1px solid #e2e8f0', borderRadius: 6, marginBottom: 10 },
  resetBtn: { width: '100%', padding: '8px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 6, cursor: 'pointer', fontSize: 11, marginBottom: 16 },
  themeBtn: { display: 'flex', alignItems: 'center', padding: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: 8, cursor: 'pointer', width: '100%', marginBottom: 8 },
  noSelection: { textAlign: 'center', padding: 60, color: '#94a3b8' },
  propSection: { marginBottom: 20 },
  propSectionTitle: { fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: '#64748b', margin: '0 0 8px', paddingBottom: 4, borderBottom: '1px solid #e2e8f0' },
  propGrid: { display: 'grid', gridTemplateColumns: 'auto 1fr', gap: '8px 12px', alignItems: 'center', marginBottom: 12, fontSize: 12 },
  propLabel: { fontSize: 11, color: '#64748b', marginBottom: 2 },
  textarea: { width: '100%', padding: '8px', border: '1px solid #e2e8f0', borderRadius: 6, fontSize: 12, resize: 'vertical' },
};

export default TemplateBuilder;
