// // 1.40
// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';

// export default function ResumePreview() {
//   const navigate = useNavigate();
//   const [template, setTemplate] = useState(null);
//   const [saving, setSaving] = useState(false);
//   const printRef = useRef(null);

//   useEffect(() => {
//     const raw = sessionStorage.getItem('filledTemplate');
//     if (!raw) {
//       navigate('/templates');
//       return;
//     }
//     try {
//       setTemplate(JSON.parse(raw));
//     } catch (_) {
//       navigate('/templates');
//     }
//   }, [navigate]);

//   /* ── Save a copy to local storage ── */
//   const handleSave = () => {
//     setSaving(true);
//     const saved = JSON.parse(localStorage.getItem('tb_generated_resumes') || '[]');
//     saved.push({ ...template, savedAt: new Date().toISOString() });
//     localStorage.setItem('tb_generated_resumes', JSON.stringify(saved));
//     setTimeout(() => setSaving(false), 800);
//   };

//   /* ── PDF via browser print ── */
//   const handleDownload = () => window.print();

//   /* ── Go back to gallery and fill same template again ── */
//   const handleFillAgain = () => {
//     navigate('/templates');
//   };

//   /* ── Edit the filled result on canvas ── */
//   const handleEdit = () => {
//     sessionStorage.setItem('extractedTemplate', JSON.stringify({
//       elements: template.elements,
//       canvasSize: template.canvasSize,
//       background: template.background,
//       templateName: `${template.originalTemplateName} — edited`,
//     }));
//     navigate('/builder/uploaded');
//   };

//   if (!template) {
//     return (
//       <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', color: '#94a3b8', fontFamily: 'system-ui' }}>
//         Loading…
//       </div>
//     );
//   }

//   const { elements = [], canvasSize = { width: 794, height: 1123 }, background = {} } = template;

//   return (
//     <div style={styles.root}>
//       {/* ── Toolbar ── */}
//       <div style={styles.toolbar} className="no-print">
//         <button onClick={() => navigate('/templates')} style={styles.tbBtn()}>← Templates</button>

//         <div style={styles.tbTitle}>
//           {template.originalTemplateName || template.template_name || 'Generated Resume'}
//         </div>

//         <div style={{ display: 'flex', gap: 8 }}>
//           <button onClick={handleFillAgain} style={styles.tbBtn()}>🔄 Fill Again</button>
//           <button onClick={handleEdit}      style={styles.tbBtn()}>✏️ Edit</button>
//           <button onClick={handleSave}      style={styles.tbBtn('#10b981')}>
//             {saving ? '✓ Saved' : '💾 Save'}
//           </button>
//           <button onClick={handleDownload}  style={styles.tbBtn('#3b82f6')}>⬇ Download PDF</button>
//         </div>
//       </div>

//       {/* ── Canvas ── */}
//       <div style={styles.scrollArea}>
//         <div
//           ref={printRef}
//           style={{
//             width: canvasSize.width,
//             minHeight: canvasSize.height,
//             background: background.color || '#ffffff',
//             position: 'relative',
//             margin: '0 auto',
//             boxShadow: '0 24px 80px rgba(0,0,0,0.35)',
//           }}
//           id="resume-page"
//         >
//           {[...elements]
//             .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//             .map((el) => {
//               if (!el || el.visible === false) return null;

//               const base = {
//                 position: 'absolute',
//                 left: el.x,
//                 top: el.y,
//                 width: el.width,
//                 height: el.height,
//                 transform: `rotate(${el.rotation || 0}deg)`,
//                 opacity: el.opacity ?? 1,
//                 zIndex: el.zIndex || 0,
//               };

//               if (el.type === 'text') {
//                 return (
//                   <div
//                     key={el.id}
//                     style={{
//                       ...base,
//                       fontFamily: el.fontFamily || 'Georgia, serif',
//                       fontSize: el.fontSize || 13,
//                       fontWeight: el.fontWeight || '400',
//                       fontStyle: el.fontStyle || 'normal',
//                       textDecoration: el.textDecoration || 'none',
//                       color: el.fontColor || '#1e293b',
//                       textAlign: el.textAlign || 'left',
//                       lineHeight: el.lineHeight || 1.5,
//                       letterSpacing: el.letterSpacing || 0,
//                       backgroundColor: el.backgroundColor || 'transparent',
//                       borderRadius: el.borderRadius || 0,
//                       whiteSpace: 'pre-wrap',
//                       wordBreak: 'break-word',
//                       overflow: 'hidden',
//                       display: 'flex',
//                       flexDirection: 'column',
//                       justifyContent: el.verticalAlign || 'flex-start',
//                       paddingTop:    el.paddingTop    || 0,
//                       paddingRight:  el.paddingRight  || 0,
//                       paddingBottom: el.paddingBottom || 0,
//                       paddingLeft:   el.paddingLeft   || 0,
//                       border: el.borderWidth ? `${el.borderWidth}px ${el.borderStyle || 'solid'} ${el.borderColor || '#ccc'}` : 'none',
//                     }}
//                   >
//                     {el.content}
//                   </div>
//                 );
//               }

//               if (el.type === 'shape') {
//                 return (
//                   <div
//                     key={el.id}
//                     style={{
//                       ...base,
//                       backgroundColor: el.fillColor || '#2563eb',
//                       borderRadius: el.borderRadius || 0,
//                     }}
//                   />
//                 );
//               }

//               if (el.type === 'line') {
//                 return (
//                   <div
//                     key={el.id}
//                     style={{ ...base, backgroundColor: el.strokeColor || el.fillColor || '#1e293b' }}
//                   />
//                 );
//               }

//               if (el.type === 'image' && el.imageSrc) {
//                 return (
//                   <div key={el.id} style={{ ...base, overflow: 'hidden', borderRadius: el.borderRadius || 0 }}>
//                     <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                   </div>
//                 );
//               }

//               return null;
//             })}
//         </div>
//       </div>

//       <style>{`
//         @media print {
//           .no-print { display: none !important; }
//           body { margin: 0; background: white; }
//           #resume-page { box-shadow: none !important; margin: 0 !important; }
//         }
//       `}</style>
//     </div>
//   );
// }

// const styles = {
//   root: {
//     minHeight: '100vh',
//     background: '#0f172a',
//     fontFamily: "'DM Sans', system-ui, sans-serif",
//     display: 'flex',
//     flexDirection: 'column',
//   },
//   toolbar: {
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: '0 20px',
//     height: 54,
//     background: '#1e293b',
//     borderBottom: '1px solid rgba(255,255,255,0.07)',
//     gap: 12,
//     flexShrink: 0,
//   },
//   tbTitle: {
//     color: '#f1f5f9',
//     fontWeight: 600,
//     fontSize: 14,
//     flex: 1,
//     textAlign: 'center',
//     overflow: 'hidden',
//     textOverflow: 'ellipsis',
//     whiteSpace: 'nowrap',
//   },
//   tbBtn: (accent) => ({
//     padding: '7px 14px',
//     background: accent ? accent : 'rgba(255,255,255,0.08)',
//     color: '#f1f5f9',
//     border: 'none',
//     borderRadius: 7,
//     cursor: 'pointer',
//     fontSize: 12,
//     fontWeight: 500,
//     whiteSpace: 'nowrap',
//   }),
//   scrollArea: {
//     flex: 1,
//     overflowY: 'auto',
//     background: '#e2e8f0',
//     padding: '48px 24px',
//   },
// };











// // pages/ResumePreview.jsx
// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import html2canvas from 'html2canvas';
// import jsPDF from 'jspdf';
// import toast, { Toaster } from 'react-hot-toast';

// export default function ResumePreview() {
//   const navigate = useNavigate();
//   const [template, setTemplate] = useState(null);
//   const [isGenerating, setIsGenerating] = useState(false);
//   const previewRef = useRef(null);

//   useEffect(() => {
//     const raw = sessionStorage.getItem('filledTemplate');
//     if (!raw) {
//       toast.error('No filled template found');
//       navigate('/templates');
//       return;
//     }
//     try {
//       const data = JSON.parse(raw);
//       setTemplate(data);
//     } catch (e) {
//       toast.error('Failed to load preview');
//       navigate('/templates');
//     }
//   }, [navigate]);

//   const downloadAsPDF = async () => {
//     if (!previewRef.current) return;
    
//     setIsGenerating(true);
//     toast.loading('Generating PDF...', { id: 'pdf-gen' });
    
//     try {
//       const element = previewRef.current;
//       const pages = template.pages || [template.elements || []];
      
//       // Create a new PDF document
//       const pdf = new jsPDF({
//         unit: 'px',
//         format: 'a4',
//         orientation: 'portrait'
//       });
      
//       let isFirstPage = true;
      
//       for (let i = 0; i < pages.length; i++) {
//         // Get the page element
//         const pageElement = element.querySelector(`[data-page="${i}"]`);
//         if (!pageElement) continue;
        
//         // Capture the page as canvas
//         const canvas = await html2canvas(pageElement, {
//           scale: 3, // Higher quality
//           useCORS: true,
//           logging: false,
//           backgroundColor: '#ffffff'
//         });
        
//         const imgData = canvas.toDataURL('image/png');
//         const imgWidth = pdf.internal.pageSize.getWidth();
//         const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
//         if (!isFirstPage) {
//           pdf.addPage();
//         }
        
//         pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight, undefined, 'FAST');
//         isFirstPage = false;
//       }
      
//       // Save the PDF
//       pdf.save(`${template.originalTemplateName || 'resume'}_filled.pdf`);
//       toast.success('PDF downloaded successfully!', { id: 'pdf-gen' });
//     } catch (error) {
//       console.error('PDF generation error:', error);
//       toast.error('Failed to generate PDF', { id: 'pdf-gen' });
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   const downloadAsHTML = () => {
//     if (!previewRef.current) return;
    
//     const htmlContent = previewRef.current.outerHTML;
//     const blob = new Blob([htmlContent], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${template.originalTemplateName || 'resume'}_filled.html`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success('HTML downloaded!');
//   };

//   const handlePrint = () => {
//     window.print();
//   };

//   if (!template) {
//     return (
//       <div style={styles.loading}>
//         <div style={styles.spinner}></div>
//         <p>Loading preview...</p>
//       </div>
//     );
//   }

//   const pages = template.pages && template.pages.length > 0
//     ? template.pages
//     : [template.elements || []];

//   const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;

//   return (
//     <div style={styles.root}>
//       <Toaster position="top-right" />
      
//       {/* Toolbar */}
//       <div style={styles.toolbar}>
//         <button style={styles.backBtn} onClick={() => navigate('/templates')}>
//           ← Back to Gallery
//         </button>
//         <div style={styles.toolbarTitle}>
//           {template.originalTemplateName || 'Resume Preview'}
//         </div>
//         <div style={styles.actionButtons}>
//           <button 
//             style={styles.downloadBtn} 
//             onClick={downloadAsHTML}
//             disabled={isGenerating}
//           >
//             📄 Download HTML
//           </button>
//           <button 
//             style={styles.printBtn} 
//             onClick={handlePrint}
//             disabled={isGenerating}
//           >
//             🖨️ Print
//           </button>
//           <button 
//             style={styles.pdfBtn} 
//             onClick={downloadAsPDF}
//             disabled={isGenerating}
//           >
//             {isGenerating ? '⏳ Generating...' : '📑 Download PDF'}
//           </button>
//         </div>
//       </div>

//       {/* Preview Area */}
//       <div style={styles.previewArea}>
//         <div ref={previewRef} style={styles.pagesContainer}>
//           {pages.map((pageElements, pageIndex) => (
//             <div
//               key={pageIndex}
//               data-page={pageIndex}
//               style={{
//                 width: canvasSize.width,
//                 minHeight: canvasSize.height,
//                 background: background.image ? `url(${background.image}) center/cover` : (background.color || '#ffffff'),
//                 position: 'relative',
//                 margin: '0 auto 20px auto',
//                 boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
//                 pageBreakAfter: pages.length > 1 ? 'always' : 'auto',
//               }}
//             >
//               {pageElements
//                 .filter(el => el.visible !== false)
//                 .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                 .map(el => {
//                   const baseStyle = {
//                     position: 'absolute',
//                     left: el.x,
//                     top: el.y,
//                     width: el.width,
//                     height: el.height,
//                     transform: `rotate(${el.rotation || 0}deg)`,
//                     opacity: el.opacity ?? 1,
//                     zIndex: el.zIndex || 0,
//                     boxSizing: 'border-box',
//                   };

//                   if (el.type === 'text') {
//                     return (
//                       <div
//                         key={el.id}
//                         style={{
//                           ...baseStyle,
//                           fontFamily: el.fontFamily || 'Arial',
//                           fontSize: el.fontSize || 12,
//                           fontWeight: el.fontWeight || '400',
//                           color: el.fontColor || '#1e293b',
//                           textAlign: el.textAlign || 'left',
//                           lineHeight: el.lineHeight || 1.5,
//                           letterSpacing: el.letterSpacing || 0,
//                           backgroundColor: el.backgroundColor || 'transparent',
//                           borderRadius: el.borderRadius || 0,
//                           whiteSpace: 'pre-wrap',
//                           wordBreak: 'break-word',
//                           overflow: 'hidden',
//                           paddingTop: el.paddingTop || 0,
//                           paddingRight: el.paddingRight || 0,
//                           paddingBottom: el.paddingBottom || 0,
//                           paddingLeft: el.paddingLeft || 0,
//                           border: el.borderWidth ? `${el.borderWidth}px ${el.borderStyle || 'solid'} ${el.borderColor || '#ccc'}` : 'none',
//                         }}
//                       >
//                         {el.content}
//                       </div>
//                     );
//                   }

//                   if (el.type === 'shape') {
//                     return (
//                       <div
//                         key={el.id}
//                         style={{
//                           ...baseStyle,
//                           backgroundColor: el.fillColor || '#3b82f6',
//                           borderRadius: el.borderRadius || 0,
//                           border: el.strokeWidth ? `${el.strokeWidth}px solid ${el.strokeColor || '#000'}` : 'none',
//                         }}
//                       />
//                     );
//                   }

//                   if (el.type === 'line') {
//                     return (
//                       <div
//                         key={el.id}
//                         style={{
//                           ...baseStyle,
//                           backgroundColor: el.strokeColor || '#cbd5e1',
//                         }}
//                       />
//                     );
//                   }

//                   if (el.type === 'image' && el.imageSrc) {
//                     return (
//                       <div
//                         key={el.id}
//                         style={{
//                           ...baseStyle,
//                           overflow: 'hidden',
//                           borderRadius: el.borderRadius || 0,
//                         }}
//                       >
//                         <img
//                           src={el.imageSrc}
//                           alt=""
//                           style={{ width: '100%', height: '100%', objectFit: 'cover' }}
//                         />
//                       </div>
//                     );
//                   }

//                   return null;
//                 })}
//             </div>
//           ))}
//         </div>
//       </div>

//       <style>{`
//         @media print {
//           body {
//             margin: 0;
//             padding: 0;
//           }
//           .no-print {
//             display: none !important;
//           }
//           div[data-page] {
//             page-break-after: always;
//             break-inside: avoid;
//             box-shadow: none !important;
//             margin: 0 !important;
//           }
//         }
//       `}</style>
//     </div>
//   );
// }

// const styles = {
//   root: {
//     minHeight: '100vh',
//     background: '#e2e8f0',
//     display: 'flex',
//     flexDirection: 'column',
//   },
//   toolbar: {
//     position: 'sticky',
//     top: 0,
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: '12px 24px',
//     background: '#1e293b',
//     color: '#f1f5f9',
//     borderBottom: '1px solid #334155',
//     zIndex: 100,
//   },
//   backBtn: {
//     padding: '8px 16px',
//     background: '#334155',
//     color: '#f1f5f9',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 14,
//   },
//   toolbarTitle: {
//     fontSize: 18,
//     fontWeight: 600,
//     color: '#38bdf8',
//   },
//   actionButtons: {
//     display: 'flex',
//     gap: 12,
//   },
//   downloadBtn: {
//     padding: '8px 20px',
//     background: '#8b5cf6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 600,
//   },
//   printBtn: {
//     padding: '8px 20px',
//     background: '#f59e0b',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 600,
//   },
//   pdfBtn: {
//     padding: '8px 20px',
//     background: '#10b981',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 600,
//   },
//   previewArea: {
//     flex: 1,
//     overflowY: 'auto',
//     padding: '40px 24px',
//     display: 'flex',
//     justifyContent: 'center',
//   },
//   pagesContainer: {
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'center',
//   },
//   loading: {
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'center',
//     justifyContent: 'center',
//     minHeight: '100vh',
//     background: '#0f172a',
//     color: '#f1f5f9',
//   },
//   spinner: {
//     width: 40,
//     height: 40,
//     border: '4px solid #334155',
//     borderTopColor: '#38bdf8',
//     borderRadius: '50%',
//     animation: 'spin 1s linear infinite',
//     marginBottom: 16,
//   },
// };

// // Add keyframes for spinner
// const styleSheet = document.createElement("style");
// styleSheet.textContent = `
//   @keyframes spin {
//     to { transform: rotate(360deg); }
//   }
// `;
// document.head.appendChild(styleSheet);









// // pages/ResumePreview.jsx
// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import html2canvas from 'html2canvas';
// import jsPDF from 'jspdf';
// import toast, { Toaster } from 'react-hot-toast';

// // ─── helper: pick the right string to render ────────────────────────────────
// // After fill, el.isPlaceholder === false and el.content holds real text.
// // During preview-dummy flow, el.displayContent may also hold real text.
// // We always prefer: real content > displayContent > empty string.
// function resolveContent(el) {
//   // If it's still a live placeholder ({{...}}) show nothing in final render
//   const raw = el.content || '';
//   const isStillPlaceholder =
//     el.isPlaceholder && raw.startsWith('{{') && raw.endsWith('}}');
//   if (isStillPlaceholder) return '';

//   // Prefer content; fall back to displayContent only when content is a placeholder tag
//   if (raw && !(raw.startsWith('{{') && raw.endsWith('}}'))) return raw;
//   const display = el.displayContent || '';
//   if (display && !(display.startsWith('{{') && display.endsWith('}}'))) return display;
//   return '';
// }

// export default function ResumePreview() {
//   const navigate = useNavigate();
//   const [template, setTemplate] = useState(null);
//   const [isGenerating, setIsGenerating] = useState(false);
//   const previewRef = useRef(null);

//   useEffect(() => {
//     const raw = sessionStorage.getItem('filledTemplate');
//     if (!raw) {
//       toast.error('No filled template found');
//       navigate('/templates');
//       return;
//     }
//     try {
//       const data = JSON.parse(raw);
//       setTemplate(data);
//     } catch (e) {
//       toast.error('Failed to load preview');
//       navigate('/templates');
//     }
//   }, [navigate]);

//   // ── PDF download ─────────────────────────────────────────────────────────
//   const downloadAsPDF = async () => {
//     if (!previewRef.current) return;
//     setIsGenerating(true);
//     toast.loading('Generating PDF...', { id: 'pdf-gen' });
//     try {
//       const pages = template.pages || [template.elements || []];
//       const pdf = new jsPDF({ unit: 'px', format: 'a4', orientation: 'portrait' });
//       let first = true;
//       for (let i = 0; i < pages.length; i++) {
//         const pageEl = previewRef.current.querySelector(`[data-page="${i}"]`);
//         if (!pageEl) continue;
//         const canvas = await html2canvas(pageEl, {
//           scale: 3,
//           useCORS: true,
//           logging: false,
//           backgroundColor: '#ffffff',
//         });
//         const imgData = canvas.toDataURL('image/png');
//         const w = pdf.internal.pageSize.getWidth();
//         const h = (canvas.height * w) / canvas.width;
//         if (!first) pdf.addPage();
//         pdf.addImage(imgData, 'PNG', 0, 0, w, h, undefined, 'FAST');
//         first = false;
//       }
//       pdf.save(`${template.originalTemplateName || 'resume'}_filled.pdf`);
//       toast.success('PDF downloaded!', { id: 'pdf-gen' });
//     } catch (err) {
//       console.error(err);
//       toast.error('Failed to generate PDF', { id: 'pdf-gen' });
//     } finally {
//       setIsGenerating(false);
//     }
//   };

//   // ── HTML download ─────────────────────────────────────────────────────────
//   const downloadAsHTML = () => {
//     if (!previewRef.current) return;
//     const blob = new Blob([previewRef.current.outerHTML], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${template.originalTemplateName || 'resume'}_filled.html`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success('HTML downloaded!');
//   };

//   // ── Loading state ─────────────────────────────────────────────────────────
//   if (!template) {
//     return (
//       <div style={S.loading}>
//         <div style={S.spinner} />
//         <p style={{ color: '#94a3b8', marginTop: 16 }}>Loading preview…</p>
//       </div>
//     );
//   }

//   const pages =
//     template.pages && template.pages.length > 0
//       ? template.pages
//       : [template.elements || []];

//   const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;

//   // ── Render one element ────────────────────────────────────────────────────
//   const renderElement = (el) => {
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
//       const text = resolveContent(el);
//       // Skip unfilled placeholders entirely (no empty dashed boxes)
//       if (!text && el.isPlaceholder) return null;

//       return (
//         <div
//           key={el.id}
//           style={{
//             ...base,
//             fontFamily: el.fontFamily || 'Arial',
//             fontSize: el.fontSize || 12,
//             fontWeight: el.fontWeight || '400',
//             color: el.isPlaceholder ? 'transparent' : (el.fontColor || '#1e293b'),
//             textAlign: el.textAlign || 'left',
//             lineHeight: el.lineHeight || 1.5,
//             letterSpacing: `${el.letterSpacing || 0}px`,
//             // Remove placeholder styling after fill
//             backgroundColor: el.isPlaceholder ? 'transparent' : (el.backgroundColor || 'transparent'),
//             border: (!el.isPlaceholder && el.borderWidth)
//               ? `${el.borderWidth}px ${el.borderStyle || 'solid'} ${el.borderColor || '#ccc'}`
//               : 'none',
//             borderRadius: el.borderRadius || 0,
//             padding: `${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px`,
//             whiteSpace: 'pre-wrap',
//             wordBreak: 'break-word',
//             overflow: 'hidden',
//             boxShadow: (el.shadowBlur || el.shadowX || el.shadowY)
//               ? `${el.shadowX || 0}px ${el.shadowY || 0}px ${el.shadowBlur || 0}px ${el.shadowColor || '#000'}`
//               : 'none',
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
//         <div
//           key={el.id}
//           style={{ ...base, backgroundColor: el.strokeColor || '#cbd5e1' }}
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
//             border: el.borderWidth
//               ? `${el.borderWidth}px ${el.borderStyle || 'solid'} ${el.borderColor || '#ccc'}`
//               : 'none',
//           }}
//         >
//           <img
//             src={el.imageSrc}
//             alt=""
//             style={{ width: '100%', height: '100%', objectFit: 'cover' }}
//           />
//         </div>
//       );
//     }

//     return null;
//   };

//   // ── Main render ───────────────────────────────────────────────────────────
//   return (
//     <div style={S.root}>
//       <Toaster position="top-right" />

//       {/* ── Toolbar ── */}
//       <div style={S.toolbar} className="no-print">
//         <button style={S.backBtn} onClick={() => navigate('/templates')}>
//           ← Back to Gallery
//         </button>

//         <div style={S.toolbarTitle}>
//           {template.originalTemplateName || 'Resume Preview'}
//         </div>

//         <div style={S.actions}>
//           <button style={S.btnPurple} onClick={downloadAsHTML} disabled={isGenerating}>
//             📄 HTML
//           </button>
//           <button style={S.btnAmber} onClick={() => window.print()} disabled={isGenerating}>
//             🖨️ Print
//           </button>
//           <button style={S.btnGreen} onClick={downloadAsPDF} disabled={isGenerating}>
//             {isGenerating ? '⏳ Generating…' : '📑 PDF'}
//           </button>
//         </div>
//       </div>

//       {/* ── Pages ── */}
//       <div style={S.previewArea}>
//         <div ref={previewRef} style={S.pagesWrap}>
//           {pages.map((pageElements, pi) => (
//             <div
//               key={pi}
//               data-page={pi}
//               style={{
//                 width: canvasSize.width,
//                 minHeight: canvasSize.height,
//                 background: background.image
//                   ? `url(${background.image}) center/cover no-repeat`
//                   : (background.color || '#ffffff'),
//                 position: 'relative',
//                 margin: '0 auto 32px',
//                 boxShadow: '0 12px 48px rgba(0,0,0,0.18)',
//                 overflow: 'hidden',
//                 pageBreakAfter: pages.length > 1 ? 'always' : 'auto',
//               }}
//             >
//               {pageElements
//                 .filter((el) => el.visible !== false)
//                 .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                 .map(renderElement)}
//             </div>
//           ))}
//         </div>
//       </div>

//       <style>{`
//         @media print {
//           .no-print { display: none !important; }
//           body { margin: 0; padding: 0; background: white; }
//           [data-page] {
//             page-break-after: always;
//             break-inside: avoid;
//             box-shadow: none !important;
//             margin: 0 !important;
//           }
//         }
//         @keyframes spin { to { transform: rotate(360deg); } }
//       `}</style>
//     </div>
//   );
// }

// // ─── Styles ──────────────────────────────────────────────────────────────────
// const btnBase = {
//   padding: '8px 18px',
//   border: 'none',
//   borderRadius: 8,
//   cursor: 'pointer',
//   fontSize: 13,
//   fontWeight: 600,
//   transition: 'opacity .15s',
// };

// const S = {
//   root: {
//     minHeight: '100vh',
//     background: '#e2e8f0',
//     display: 'flex',
//     flexDirection: 'column',
//     fontFamily: 'system-ui, -apple-system, sans-serif',
//   },
//   toolbar: {
//     position: 'sticky',
//     top: 0,
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: '12px 24px',
//     background: '#1e293b',
//     borderBottom: '1px solid #334155',
//     zIndex: 100,
//     gap: 16,
//   },
//   backBtn: {
//     ...btnBase,
//     background: '#334155',
//     color: '#f1f5f9',
//   },
//   toolbarTitle: {
//     flex: 1,
//     textAlign: 'center',
//     fontSize: 17,
//     fontWeight: 700,
//     color: '#38bdf8',
//     overflow: 'hidden',
//     textOverflow: 'ellipsis',
//     whiteSpace: 'nowrap',
//   },
//   actions: { display: 'flex', gap: 10 },
//   btnPurple: { ...btnBase, background: '#8b5cf6', color: '#fff' },
//   btnAmber:  { ...btnBase, background: '#f59e0b', color: '#fff' },
//   btnGreen:  { ...btnBase, background: '#10b981', color: '#fff' },
//   previewArea: {
//     flex: 1,
//     overflowY: 'auto',
//     padding: '40px 24px',
//     display: 'flex',
//     justifyContent: 'center',
//   },
//   pagesWrap: {
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'center',
//   },
//   loading: {
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'center',
//     justifyContent: 'center',
//     minHeight: '100vh',
//     background: '#0f172a',
//     color: '#f1f5f9',
//   },
//   spinner: {
//     width: 40,
//     height: 40,
//     border: '4px solid #334155',
//     borderTopColor: '#38bdf8',
//     borderRadius: '50%',
//     animation: 'spin 1s linear infinite',
//   },
// };







// pages/ResumePreview.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import toast, { Toaster } from 'react-hot-toast';

// ─── Resolve display text for an element ─────────────────────────────────────
function resolveContent(el) {
  const raw = el.content || '';
  const display = el.displayContent || '';

  const isPlaceholderTag = (s) =>
    typeof s === 'string' && s.startsWith('{{') && s.endsWith('}}');

  // Still an unfilled placeholder — show nothing
  if (el.isPlaceholder && isPlaceholderTag(raw)) return '';

  // Content has real text
  if (raw && !isPlaceholderTag(raw)) return raw;

  // Fallback to displayContent
  if (display && !isPlaceholderTag(display)) return display;

  return '';
}

// ─── Text element renderer ────────────────────────────────────────────────────
function TextElement({ el }) {
  const text = resolveContent(el);

  // Don't render empty unfilled placeholders
  if (!text) return null;

  return (
    <div
      style={{
        position: 'absolute',
        left: el.x,
        top: el.y,
        width: el.width,
        height: el.height,
        transform: `rotate(${el.rotation || 0}deg)`,
        opacity: el.opacity ?? 1,
        zIndex: el.zIndex || 0,
        boxSizing: 'border-box',
        fontFamily: el.fontFamily || 'Arial, sans-serif',
        fontSize: `${el.fontSize || 12}px`,
        fontWeight: el.fontWeight || '400',
        color: el.fontColor || '#1e293b',
        textAlign: el.textAlign || 'left',
        lineHeight: el.lineHeight || 1.5,
        letterSpacing: `${el.letterSpacing || 0}px`,
        backgroundColor: 'transparent',
        border: 'none',
        borderRadius: el.borderRadius || 0,
        padding: `${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px`,
        whiteSpace: 'pre-wrap',
        wordBreak: 'break-word',
        overflow: 'hidden',
        boxShadow:
          el.shadowBlur || el.shadowX || el.shadowY
            ? `${el.shadowX || 0}px ${el.shadowY || 0}px ${el.shadowBlur || 0}px ${el.shadowColor || '#000'}`
            : 'none',
      }}
    >
      {text}
    </div>
  );
}

// ─── Shape element renderer ───────────────────────────────────────────────────
function ShapeElement({ el }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: el.x,
        top: el.y,
        width: el.width,
        height: el.height,
        transform: `rotate(${el.rotation || 0}deg)`,
        opacity: el.opacity ?? 1,
        zIndex: el.zIndex || 0,
        boxSizing: 'border-box',
        backgroundColor: el.fillColor || '#3b82f6',
        borderRadius: el.borderRadius || 0,
        border: el.strokeWidth
          ? `${el.strokeWidth}px solid ${el.strokeColor || '#000'}`
          : 'none',
      }}
    />
  );
}

// ─── Line element renderer ────────────────────────────────────────────────────
function LineElement({ el }) {
  return (
    <div
      style={{
        position: 'absolute',
        left: el.x,
        top: el.y,
        width: el.width,
        height: el.height,
        transform: `rotate(${el.rotation || 0}deg)`,
        opacity: el.opacity ?? 1,
        zIndex: el.zIndex || 0,
        backgroundColor: el.strokeColor || '#cbd5e1',
      }}
    />
  );
}

// ─── Image element renderer ───────────────────────────────────────────────────
function ImageElement({ el }) {
  if (!el.imageSrc) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: el.x,
        top: el.y,
        width: el.width,
        height: el.height,
        transform: `rotate(${el.rotation || 0}deg)`,
        opacity: el.opacity ?? 1,
        zIndex: el.zIndex || 0,
        overflow: 'hidden',
        borderRadius: el.borderRadius || 0,
        border: el.borderWidth
          ? `${el.borderWidth}px ${el.borderStyle || 'solid'} ${el.borderColor || '#ccc'}`
          : 'none',
      }}
    >
      <img
        src={el.imageSrc}
        alt=""
        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
      />
    </div>
  );
}

// ─── Single element dispatcher ────────────────────────────────────────────────
function RenderElement({ el }) {
  if (el.visible === false) return null;
  if (el.type === 'text') return <TextElement el={el} />;
  if (el.type === 'shape') return <ShapeElement el={el} />;
  if (el.type === 'line') return <LineElement el={el} />;
  if (el.type === 'image') return <ImageElement el={el} />;
  return null;
}

// ─── Page renderer ────────────────────────────────────────────────────────────
function PageRenderer({ pageElements, canvasSize, background, pageIndex, totalPages }) {
  const sorted = [...pageElements]
    .filter((el) => el.visible !== false)
    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0));

  return (
    <div
      data-page={pageIndex}
      style={{
        width: canvasSize.width,
        minHeight: canvasSize.height,
        background: background.image
          ? `url(${background.image}) center/cover no-repeat`
          : background.color || '#ffffff',
        position: 'relative',
        margin: '0 auto 40px',
        boxShadow: '0 12px 48px rgba(0,0,0,0.18)',
        overflow: 'hidden',
        pageBreakAfter: totalPages > 1 ? 'always' : 'auto',
        flexShrink: 0,
      }}
    >
      {sorted.map((el) => (
        <RenderElement key={el.id} el={el} />
      ))}
    </div>
  );
}

// ─── Main Component ───────────────────────────────────────────────────────────
export default function ResumePreview() {
  const navigate = useNavigate();
  const [template, setTemplate] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const previewRef = useRef(null);

  useEffect(() => {
    const raw = sessionStorage.getItem('filledTemplate');
    if (!raw) {
      toast.error('No filled template found');
      navigate('/templates');
      return;
    }
    try {
      const data = JSON.parse(raw);
      setTemplate(data);
    } catch {
      toast.error('Failed to load preview');
      navigate('/templates');
    }
  }, [navigate]);

  // ── PDF download ─────────────────────────────────────────────────────────
  const downloadAsPDF = async () => {
    if (!previewRef.current) return;
    setIsGenerating(true);
    toast.loading('Generating PDF...', { id: 'pdf-gen' });
    try {
      const pages = template.pages?.length > 0 ? template.pages : [template.elements || []];
      const pdf = new jsPDF({ unit: 'px', format: 'a4', orientation: 'portrait' });
      let first = true;

      for (let i = 0; i < pages.length; i++) {
        const pageEl = previewRef.current.querySelector(`[data-page="${i}"]`);
        if (!pageEl) continue;
        const canvas = await html2canvas(pageEl, {
          scale: 3,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
        });
        const imgData = canvas.toDataURL('image/png');
        const w = pdf.internal.pageSize.getWidth();
        const h = (canvas.height * w) / canvas.width;
        if (!first) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, 0, w, h, undefined, 'FAST');
        first = false;
      }

      pdf.save(`${template.originalTemplateName || 'resume'}_filled.pdf`);
      toast.success('PDF downloaded!', { id: 'pdf-gen' });
    } catch (err) {
      console.error(err);
      toast.error('Failed to generate PDF', { id: 'pdf-gen' });
    } finally {
      setIsGenerating(false);
    }
  };

  // ── HTML download ─────────────────────────────────────────────────────────
  const downloadAsHTML = () => {
    if (!previewRef.current) return;
    const blob = new Blob([previewRef.current.outerHTML], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${template.originalTemplateName || 'resume'}_filled.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('HTML downloaded!');
  };

  // ── Loading state ─────────────────────────────────────────────────────────
  if (!template) {
    return (
      <div style={S.loading}>
        <div style={S.spinner} />
        <p style={{ color: '#94a3b8', marginTop: 16 }}>Loading preview…</p>
      </div>
    );
  }

  const pages =
    template.pages && template.pages.length > 0
      ? template.pages
      : [template.elements || []];

  const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;

  // ── Main render ───────────────────────────────────────────────────────────
  return (
    <div style={S.root}>
      <Toaster position="top-right" />

      {/* Toolbar */}
      <div style={S.toolbar} className="no-print">
        <button style={S.backBtn} onClick={() => navigate('/templates')}>
          ← Back to Gallery
        </button>

        <div style={S.toolbarTitle}>
          {template.originalTemplateName || 'Resume Preview'}
        </div>

        <div style={S.actions}>
          <button style={S.btnPurple} onClick={downloadAsHTML} disabled={isGenerating}>
            📄 HTML
          </button>
          <button style={S.btnAmber} onClick={() => window.print()} disabled={isGenerating}>
            🖨️ Print
          </button>
          <button style={S.btnGreen} onClick={downloadAsPDF} disabled={isGenerating}>
            {isGenerating ? '⏳ Generating…' : '📑 PDF'}
          </button>
        </div>
      </div>

      {/* Pages */}
      <div style={S.previewArea}>
        <div ref={previewRef} style={S.pagesWrap}>
          {pages.map((pageElements, pi) => (
            <PageRenderer
              key={pi}
              pageElements={pageElements}
              canvasSize={canvasSize}
              background={background}
              pageIndex={pi}
              totalPages={pages.length}
            />
          ))}
        </div>
      </div>

      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { margin: 0; padding: 0; background: white; }
          [data-page] {
            page-break-after: always;
            break-inside: avoid;
            box-shadow: none !important;
            margin: 0 !important;
          }
        }
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}

// ─── Styles ──────────────────────────────────────────────────────────────────
const btnBase = {
  padding: '8px 18px',
  border: 'none',
  borderRadius: 8,
  cursor: 'pointer',
  fontSize: 13,
  fontWeight: 600,
  transition: 'opacity .15s',
};

const S = {
  root: {
    minHeight: '100vh',
    background: '#e2e8f0',
    display: 'flex',
    flexDirection: 'column',
    fontFamily: 'system-ui, -apple-system, sans-serif',
  },
  toolbar: {
    position: 'sticky',
    top: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '12px 24px',
    background: '#1e293b',
    borderBottom: '1px solid #334155',
    zIndex: 100,
    gap: 16,
  },
  backBtn: { ...btnBase, background: '#334155', color: '#f1f5f9' },
  toolbarTitle: {
    flex: 1,
    textAlign: 'center',
    fontSize: 17,
    fontWeight: 700,
    color: '#38bdf8',
    overflow: 'hidden',
    textOverflow: 'ellipsis',
    whiteSpace: 'nowrap',
  },
  actions: { display: 'flex', gap: 10 },
  btnPurple: { ...btnBase, background: '#8b5cf6', color: '#fff' },
  btnAmber: { ...btnBase, background: '#f59e0b', color: '#fff' },
  btnGreen: { ...btnBase, background: '#10b981', color: '#fff' },
  previewArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '40px 24px',
    display: 'flex',
    justifyContent: 'center',
  },
  pagesWrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
  },
  loading: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: '100vh',
    background: '#0f172a',
    color: '#f1f5f9',
  },
  spinner: {
    width: 40,
    height: 40,
    border: '4px solid #334155',
    borderTopColor: '#38bdf8',
    borderRadius: '50%',
    animation: 'spin 1s linear infinite',
  },
};