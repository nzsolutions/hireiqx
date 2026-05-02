// 1.40

// import React, { useState, useEffect } from 'react';

// import { useNavigate } from 'react-router-dom';

// export default function TemplateGallery() {
//   const navigate = useNavigate();
//   const [templates, setTemplates] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');

//   useEffect(() => {
//     loadTemplates();
//   }, []);

//   const loadTemplates = () => {
//     try {
//       const saved = localStorage.getItem('tb_templates');
//       if (saved) {
//         setTemplates(JSON.parse(saved));
//       }
//     } catch (e) {
//       console.error('Failed to load templates', e);
//     }
//   };

//   const handleEditTemplate = (template, e) => {
//     e.stopPropagation();
//     localStorage.setItem('tb_selected_template', JSON.stringify(template));
//     navigate(`/builder/edit?templateId=${template.id}`);
//   };

//   const handleDeleteTemplate = (id, e) => {
//     e.stopPropagation();
//     if (window.confirm('Delete this template?')) {
//       const updated = templates.filter(t => t.id !== id);
//       localStorage.setItem('tb_templates', JSON.stringify(updated));
//       setTemplates(updated);
//     }
//   };

//   const filteredTemplates = templates.filter(t =>
//     t.name.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   return (
//     <div style={styles.root}>
//       <div style={styles.container}>
//         {/* Header */}
//         <div style={styles.header}>
//           <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
//           <h1 style={styles.title}>My Templates</h1>
//           <button style={styles.newBtn} onClick={() => navigate('/builder/new')}>
//             + Create New
//           </button>
//         </div>

//         {/* Search */}
//         <input
//           type="text"
//           placeholder="Search templates..."
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           style={styles.search}
//         />

//         {/* Templates Grid */}
//         {templates.length === 0 ? (
//           <div style={styles.empty}>
//             <div style={styles.emptyIcon}>📁</div>
//             <h3>No templates yet</h3>
//             <p>Create your first template by uploading a resume or starting fresh</p>
//             <button style={styles.emptyBtn} onClick={() => navigate('/builder/new')}>
//               Create Template
//             </button>
//           </div>
//         ) : (
//           <div style={styles.grid}>
//             {filteredTemplates.map((template) => (
//               <div key={template.id} style={styles.card}>
//                 {/* Preview */}
//                 <div style={{
//                   ...styles.preview,
//                   background: template.background?.color || '#ffffff',
//                 }}>
//                   <div style={styles.previewContent}>
//                     {template.elements?.slice(0, 6).map((el, idx) => (
//                       <div key={idx} style={{
//                         position: 'absolute',
//                         left: (el.x || 0) * 0.3,
//                         top: (el.y || 0) * 0.3,
//                         width: (el.width || 80) * 0.3,
//                         height: (el.height || 20) * 0.3,
//                         background: el.type === 'text' ? '#cbd5e1' : (el.fillColor || '#3b82f6'),
//                         borderRadius: el.borderRadius || 0,
//                         opacity: 0.6,
//                       }} />
//                     ))}
//                   </div>
//                   <div style={styles.previewOverlay}>
//                     <span>{template.elements?.length || 0} elements</span>
//                     {template.placeholders?.length > 0 && (
//                       <span style={styles.placeholderBadge}>
//                         📌 {template.placeholders.length} placeholders
//                       </span>
//                     )}
//                   </div>
//                 </div>

//                 {/* Info */}
//                 <div style={styles.info}>
//                   <h3 style={styles.templateName}>{template.name}</h3>
//                   <p style={styles.templateDate}>
//                     {new Date(template.createdAt).toLocaleDateString()}
//                   </p>
//                   {template.placeholders?.length > 0 && (
//                     <div style={styles.placeholderList}>
//                       {template.placeholders.slice(0, 3).map((p, i) => (
//                         <span key={i} style={styles.placeholderTag}>{p}</span>
//                       ))}
//                       {template.placeholders.length > 3 && (
//                         <span style={styles.placeholderTag}>+{template.placeholders.length - 3}</span>
//                       )}
//                     </div>
//                   )}
//                 </div>

//                 {/* Actions */}
//                 <div style={styles.actions}>
//                   <button style={styles.editBtn} onClick={(e) => handleEditTemplate(template, e)}>
//                     ✏️ Edit
//                   </button>
//                   <button style={styles.deleteBtn} onClick={(e) => handleDeleteTemplate(template.id, e)}>
//                     🗑 Delete
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// const styles = {
//   root: {
//     minHeight: '100vh',
//     background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
//   },
//   container: {
//     maxWidth: 1200,
//     margin: '0 auto',
//     padding: 32,
//   },
//   header: {
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     marginBottom: 32,
//   },
//   logo: {
//     fontSize: 32,
//     cursor: 'pointer',
//     color: '#38bdf8',
//   },
//   title: {
//     fontSize: 24,
//     color: '#f1f5f9',
//     margin: 0,
//   },
//   newBtn: {
//     padding: '8px 16px',
//     background: '#3b82f6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 14,
//   },
//   search: {
//     width: '100%',
//     maxWidth: 300,
//     padding: '10px 16px',
//     marginBottom: 32,
//     background: 'rgba(255,255,255,0.05)',
//     border: '1px solid rgba(255,255,255,0.1)',
//     borderRadius: 12,
//     color: '#f1f5f9',
//     outline: 'none',
//   },
//   empty: {
//     textAlign: 'center',
//     padding: 80,
//     background: 'rgba(255,255,255,0.03)',
//     borderRadius: 24,
//     color: '#94a3b8',
//   },
//   emptyIcon: { fontSize: 64, marginBottom: 16 },
//   emptyBtn: {
//     marginTop: 20,
//     padding: '10px 24px',
//     background: '#3b82f6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//   },
//   grid: {
//     display: 'grid',
//     gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
//     gap: 24,
//   },
//   card: {
//     background: 'rgba(255,255,255,0.05)',
//     borderRadius: 16,
//     border: '1px solid rgba(255,255,255,0.1)',
//     overflow: 'hidden',
//     transition: 'transform 0.2s',
//   },
//   preview: {
//     height: 180,
//     position: 'relative',
//     overflow: 'hidden',
//   },
//   previewContent: {
//     position: 'relative',
//     width: '100%',
//     height: '100%',
//   },
//   previewOverlay: {
//     position: 'absolute',
//     bottom: 0,
//     left: 0,
//     right: 0,
//     background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
//     padding: 12,
//     display: 'flex',
//     justifyContent: 'space-between',
//     color: '#fff',
//     fontSize: 11,
//   },
//   placeholderBadge: {
//     background: 'rgba(56,189,248,0.3)',
//     padding: '2px 8px',
//     borderRadius: 12,
//   },
//   info: {
//     padding: 16,
//   },
//   templateName: {
//     fontSize: 16,
//     color: '#f1f5f9',
//     margin: '0 0 4px',
//   },
//   templateDate: {
//     fontSize: 11,
//     color: '#64748b',
//     margin: '0 0 12px',
//   },
//   placeholderList: {
//     display: 'flex',
//     flexWrap: 'wrap',
//     gap: 6,
//   },
//   placeholderTag: {
//     fontSize: 10,
//     background: 'rgba(56,189,248,0.15)',
//     color: '#7dd3fc',
//     padding: '2px 8px',
//     borderRadius: 12,
//     fontFamily: 'monospace',
//   },
//   actions: {
//     display: 'flex',
//     gap: 8,
//     padding: '12px 16px 16px',
//     borderTop: '1px solid rgba(255,255,255,0.05)',
//   },
//   editBtn: {
//     flex: 1,
//     padding: '8px',
//     background: 'rgba(59,130,246,0.2)',
//     color: '#60a5fa',
//     border: '1px solid rgba(59,130,246,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 12,
//   },
//   deleteBtn: {
//     flex: 1,
//     padding: '8px',
//     background: 'rgba(239,68,68,0.2)',
//     color: '#f87171',
//     border: '1px solid rgba(239,68,68,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 12,
//   },
// };





// // components/TemplateGallery.jsx
// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';

// export default function TemplateGallery() {
//   const navigate = useNavigate();
//   const [templates, setTemplates] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [uploading, setUploading] = useState(false);

//   useEffect(() => {
//     loadTemplates();
//   }, []);

//   const loadTemplates = () => {
//     try {
//       const saved = localStorage.getItem('tb_templates');
//       if (saved) {
//         setTemplates(JSON.parse(saved));
//       }
//     } catch (e) {
//       console.error('Failed to load templates', e);
//     }
//   };

//   const handleUpload = async (file) => {
//     if (!file) return;
    
//     setUploading(true);
//     const formData = new FormData();
//     formData.append('file', file);

//     try {
//       const response = await fetch('http://localhost:8000/api/upload', {
//         method: 'POST',
//         body: formData,
//       });
      
//       if (response.ok) {
//         const data = await response.json();
//         sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
//         navigate('/builder?mode=uploaded');
//       } else {
//         alert('Upload failed');
//       }
//     } catch (error) {
//       console.error('Upload error:', error);
//       alert('Upload failed');
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleEditTemplate = (template, e) => {
//     e.stopPropagation();
//     navigate(`/builder?templateId=${template.id}`);
//   };

//   const handleDeleteTemplate = (id, e) => {
//     e.stopPropagation();
//     if (window.confirm('Delete this template?')) {
//       const updated = templates.filter(t => t.id !== id);
//       localStorage.setItem('tb_templates', JSON.stringify(updated));
//       setTemplates(updated);
//     }
//   };

//   const filteredTemplates = templates.filter(t =>
//     t.name.toLowerCase().includes(searchTerm.toLowerCase())
//   );

//   return (
//     <div style={styles.root}>
//       <div style={styles.container}>
//         {/* Header */}
//         <div style={styles.header}>
//           <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
//           <h1 style={styles.title}>My Templates</h1>
//           <div style={styles.headerActions}>
//             <label style={styles.uploadBtn}>
//               {uploading ? 'Uploading...' : '📄 Upload PDF'}
//               <input
//                 type="file"
//                 accept=".pdf,.png,.jpg,.jpeg"
//                 hidden
//                 onChange={(e) => handleUpload(e.target.files[0])}
//                 disabled={uploading}
//               />
//             </label>
//             <button style={styles.newBtn} onClick={() => navigate('/builder?mode=new')}>
//               + Create New
//             </button>
//           </div>
//         </div>

//         {/* Search */}
//         <input
//           type="text"
//           placeholder="Search templates..."
//           value={searchTerm}
//           onChange={(e) => setSearchTerm(e.target.value)}
//           style={styles.search}
//         />

//         {/* Templates Grid */}
//         {templates.length === 0 ? (
//           <div style={styles.empty}>
//             <div style={styles.emptyIcon}>📁</div>
//             <h3>No templates yet</h3>
//             <p>Upload a PDF or create a template from scratch</p>
//             <div style={styles.emptyActions}>
//               <label style={styles.emptyUploadBtn}>
//                 Upload PDF
//                 <input type="file" accept=".pdf" hidden onChange={(e) => handleUpload(e.target.files[0])} />
//               </label>
//               <button style={styles.emptyCreateBtn} onClick={() => navigate('/builder?mode=new')}>
//                 Create New
//               </button>
//             </div>
//           </div>
//         ) : (
//           <div style={styles.grid}>
//             {filteredTemplates.map((template) => (
//               <div key={template.id} style={styles.card}>
//                 {/* Preview */}
//                 <div style={{
//                   ...styles.preview,
//                   background: template.background?.color || '#ffffff',
//                 }}>
//                   <div style={styles.previewContent}>
//                     {template.elements?.slice(0, 6).map((el, idx) => (
//                       <div key={idx} style={{
//                         position: 'absolute',
//                         left: (el.x || 0) * 0.3,
//                         top: (el.y || 0) * 0.3,
//                         width: (el.width || 80) * 0.3,
//                         height: (el.height || 20) * 0.3,
//                         background: el.type === 'text' ? '#cbd5e1' : (el.fillColor || '#3b82f6'),
//                         borderRadius: el.borderRadius || 0,
//                         opacity: 0.6,
//                       }} />
//                     ))}
//                   </div>
//                   <div style={styles.previewOverlay}>
//                     <span>{template.elements?.length || 0} elements</span>
//                     {template.placeholders?.length > 0 && (
//                       <span style={styles.placeholderBadge}>
//                         📌 {template.placeholders.length} placeholders
//                       </span>
//                     )}
//                   </div>
//                 </div>

//                 {/* Info */}
//                 <div style={styles.info}>
//                   <h3 style={styles.templateName}>{template.name}</h3>
//                   <p style={styles.templateDate}>
//                     {new Date(template.createdAt).toLocaleDateString()}
//                   </p>
//                   {template.placeholders?.length > 0 && (
//                     <div style={styles.placeholderList}>
//                       {template.placeholders.slice(0, 3).map((p, i) => (
//                         <span key={i} style={styles.placeholderTag}>{p}</span>
//                       ))}
//                       {template.placeholders.length > 3 && (
//                         <span style={styles.placeholderTag}>+{template.placeholders.length - 3}</span>
//                       )}
//                     </div>
//                   )}
//                 </div>

//                 {/* Actions */}
//                 <div style={styles.actions}>
//                   <button style={styles.editBtn} onClick={(e) => handleEditTemplate(template, e)}>
//                     ✏️ Edit
//                   </button>
//                   <button style={styles.deleteBtn} onClick={(e) => handleDeleteTemplate(template.id, e)}>
//                     🗑 Delete
//                   </button>
//                 </div>
//               </div>
//             ))}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// const styles = {
//   root: { minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)' },
//   container: { maxWidth: 1200, margin: '0 auto', padding: 32 },
//   header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 32 },
//   logo: { fontSize: 32, cursor: 'pointer', color: '#38bdf8' },
//   title: { fontSize: 24, color: '#f1f5f9', margin: 0 },
//   headerActions: { display: 'flex', gap: 12 },
//   uploadBtn: { padding: '8px 16px', background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 },
//   newBtn: { padding: '8px 16px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 14 },
//   search: { width: '100%', maxWidth: 300, padding: '10px 16px', marginBottom: 32, background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#f1f5f9', outline: 'none' },
//   empty: { textAlign: 'center', padding: 80, background: 'rgba(255,255,255,0.03)', borderRadius: 24, color: '#94a3b8' },
//   emptyIcon: { fontSize: 64, marginBottom: 16 },
//   emptyActions: { display: 'flex', gap: 12, justifyContent: 'center', marginTop: 20 },
//   emptyUploadBtn: { padding: '10px 24px', background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' },
//   emptyCreateBtn: { padding: '10px 24px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' },
//   grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: 24 },
//   card: { background: 'rgba(255,255,255,0.05)', borderRadius: 16, border: '1px solid rgba(255,255,255,0.1)', overflow: 'hidden', transition: 'transform 0.2s' },
//   preview: { height: 180, position: 'relative', overflow: 'hidden' },
//   previewContent: { position: 'relative', width: '100%', height: '100%' },
//   previewOverlay: { position: 'absolute', bottom: 0, left: 0, right: 0, background: 'linear-gradient(transparent, rgba(0,0,0,0.7))', padding: 12, display: 'flex', justifyContent: 'space-between', color: '#fff', fontSize: 11 },
//   placeholderBadge: { background: 'rgba(56,189,248,0.3)', padding: '2px 8px', borderRadius: 12 },
//   info: { padding: 16 },
//   templateName: { fontSize: 16, color: '#f1f5f9', margin: '0 0 4px' },
//   templateDate: { fontSize: 11, color: '#64748b', margin: '0 0 12px' },
//   placeholderList: { display: 'flex', flexWrap: 'wrap', gap: 6 },
//   placeholderTag: { fontSize: 10, background: 'rgba(56,189,248,0.15)', color: '#7dd3fc', padding: '2px 8px', borderRadius: 12, fontFamily: 'monospace' },
//   actions: { display: 'flex', gap: 8, padding: '12px 16px 16px', borderTop: '1px solid rgba(255,255,255,0.05)' },
//   editBtn: { flex: 1, padding: '8px', background: 'rgba(59,130,246,0.2)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 8, cursor: 'pointer', fontSize: 12 },
//   deleteBtn: { flex: 1, padding: '8px', background: 'rgba(239,68,68,0.2)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, cursor: 'pointer', fontSize: 12 },
// };







// // pages/TemplateGallery.jsx
// import React, { useState, useEffect } from 'react';
// import { useNavigate } from 'react-router-dom';
// import html2canvas from 'html2canvas';
// import jsPDF from 'jspdf';
// import toast, { Toaster } from 'react-hot-toast';

// const API_URL = 'http://localhost:8000';

// const DUMMY_DATA = {
//   '{{name}}': 'Alexandra Johnson',
//   '{{title}}': 'Senior Full-Stack Engineer',
//   '{{contact}}': 'alex.johnson@email.com  |  +1 (555) 234-5678  |  San Francisco, CA  |  linkedin.com/in/alexj',
//   '{{professional_summary}}': 'Results-driven software engineer with 7+ years of experience building scalable web applications and leading cross-functional teams.',
//   '{{skills}}': 'JavaScript, TypeScript, React, Node.js, Python, FastAPI, PostgreSQL, Docker, AWS, GCP',
//   '{{experience}}': 'Senior Software Engineer — Stripe (2021–Present)\n• Led migration of payment processing service handling $2B+ annual transactions\n• Reduced API latency by 40% through caching and query optimization',
//   '{{education}}': "B.S. Computer Science — Stanford University (2014–2018)\nGPA: 3.9/4.0  |  Dean's List",
//   '{{projects}}': 'OpenReview Platform — Open-source code review tool with 3k+ GitHub stars',
//   '{{certifications}}': 'AWS Solutions Architect Professional (2023)  |  Google Cloud Professional (2022)',
//   '{{languages}}': 'English (Native)  |  Spanish (Professional)',
//   '{{content}}': 'Additional information.',
//   '{{section}}': 'Section content.',
//   '{{preamble}}': 'Preamble content.',
// };

// function fillDummyContent(content) {
//   if (!content) return '';
//   return Object.entries(DUMMY_DATA).reduce((t, [k, v]) => t.replace(k, v), content);
// }

// // ─── Template Preview Modal ───────────────────────────────────
// function TemplatePreviewModal({ template, onClose, onUseTemplate }) {
//   const [activeP, setActiveP] = useState(0);
//   if (!template) return null;

//   // normalise pages — always array-of-arrays
//   const pages = template.pages && template.pages.length > 0
//     ? template.pages
//     : [template.elements || []];

//   const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;
//   const scale = Math.min(600 / canvasSize.width, 700 / canvasSize.height);

//   return (
//     <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.88)', zIndex: 99999,
//       display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
//       onClick={onClose}>
//       <div style={{ background: '#0f172a', borderRadius: 20, border: '1px solid #1e3a5f',
//         width: '92vw', maxWidth: 950, maxHeight: '94vh', display: 'flex', flexDirection: 'column',
//         overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,0.8)' }}
//         onClick={e => e.stopPropagation()}>

//         {/* Header */}
//         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
//           padding: '16px 24px', borderBottom: '1px solid #1e293b' }}>
//           <div>
//             <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 16 }}>👁 {template.name}</div>
//             <div style={{ color: '#64748b', fontSize: 11, marginTop: 2 }}>
//               Preview with sample data · {pages.length} page{pages.length > 1 ? 's' : ''} · {(template.elements || []).length} elements
//             </div>
//           </div>
//           <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
//             {pages.length > 1 && (
//               <div style={{ display: 'flex', gap: 4 }}>
//                 {pages.map((_, i) => (
//                   <button key={i} onClick={() => setActiveP(i)}
//                     style={{ padding: '4px 10px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 12,
//                       background: activeP === i ? '#3b82f6' : '#334155', color: activeP === i ? '#fff' : '#94a3b8' }}>
//                     P{i + 1}
//                   </button>
//                 ))}
//               </div>
//             )}
//             <span style={{ padding: '4px 10px', background: 'rgba(56,189,248,0.15)', borderRadius: 20,
//               color: '#38bdf8', fontSize: 11, border: '1px solid rgba(56,189,248,0.3)' }}>📌 Dummy Data</span>
//             <button onClick={onUseTemplate}
//               style={{ padding: '8px 18px', background: '#10b981', color: '#fff', border: 'none',
//                 borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
//               🚀 Use This Template
//             </button>
//             <button onClick={onClose}
//               style={{ padding: '8px 14px', background: '#334155', color: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12 }}>
//               ✕ Close
//             </button>
//           </div>
//         </div>

//         {/* Canvas */}
//         <div style={{ flex: 1, overflowY: 'auto', background: '#e2e8f0', padding: '40px 24px', display: 'flex', justifyContent: 'center' }}>
//           <div style={{
//             width: canvasSize.width * scale, height: canvasSize.height * scale,
//             background: background.image ? `url(${background.image}) center/cover` : (background.color || '#fff'),
//             position: 'relative', boxShadow: '0 24px 80px rgba(0,0,0,0.5)', flexShrink: 0,
//           }}>
//             {(pages[activeP] || [])
//               .filter(el => el.visible !== false)
//               .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//               .map(el => {
//                 const base = {
//                   position: 'absolute', left: el.x * scale, top: el.y * scale,
//                   width: el.width * scale, height: el.height * scale,
//                   transform: `rotate(${el.rotation || 0}deg)`, opacity: el.opacity ?? 1,
//                   zIndex: el.zIndex || 0, boxSizing: 'border-box',
//                 };
//                 if (el.type === 'text') {
//                   const filled = el.isPlaceholder ? fillDummyContent(el.content) : el.content;
//                   return (
//                     <div key={el.id} style={{
//                       ...base, fontFamily: el.fontFamily || 'Arial', fontSize: (el.fontSize || 12) * scale,
//                       fontWeight: el.fontWeight || '400', color: el.fontColor || '#1e293b',
//                       textAlign: el.textAlign || 'left', lineHeight: el.lineHeight || 1.5,
//                       backgroundColor: 'transparent',
//                       borderRadius: (el.borderRadius || 0) * scale, overflow: 'hidden',
//                       whiteSpace: 'pre-wrap', wordBreak: 'break-word',
//                       paddingTop: (el.paddingTop || 0) * scale, paddingRight: (el.paddingRight || 0) * scale,
//                       paddingBottom: (el.paddingBottom || 0) * scale, paddingLeft: (el.paddingLeft || 0) * scale,
//                     }}>
//                       {filled}
//                     </div>
//                   );
//                 }
//                 if (el.type === 'shape') return (
//                   <div key={el.id} style={{ ...base, backgroundColor: el.fillColor || '#3b82f6',
//                     borderRadius: (el.borderRadius || 0) * scale,
//                     border: el.strokeWidth ? `${el.strokeWidth * scale}px solid ${el.strokeColor || '#000'}` : 'none' }} />
//                 );
//                 if (el.type === 'line') return <div key={el.id} style={{ ...base, backgroundColor: el.strokeColor || '#cbd5e1' }} />;
//                 if (el.type === 'image' && el.imageSrc) return (
//                   <div key={el.id} style={{ ...base, overflow: 'hidden', borderRadius: (el.borderRadius || 0) * scale }}>
//                     <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                   </div>
//                 );
//                 return null;
//               })}
//           </div>
//         </div>

//         <div style={{ padding: '10px 24px', borderTop: '1px solid #1e293b' }}>
//           <span style={{ color: '#64748b', fontSize: 11 }}>
//             💡 Placeholder fields show sample data. Upload a resume PDF to fill with real content.
//           </span>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Resume Preview Modal (for viewing filled template) ─────────────────────────────────────
// function ResumePreviewModal({ template, filledElements, onClose, onDownloadPDF, onDownloadHTML }) {
//   const [activeP, setActiveP] = useState(0);
  
//   if (!template) return null;

//   const pages = template.pages && template.pages.length > 0
//     ? template.pages
//     : [template.elements || []];

//   // Create a map of filled elements by ID
//   const filledMap = {};
//   (filledElements || []).forEach(el => { filledMap[el.id] = el; });

//   // Fill the pages with actual data
//   const filledPages = pages.map(pg =>
//     pg.map(el => filledMap[el.id] || el)
//   );

//   const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;
//   const scale = Math.min(600 / canvasSize.width, 700 / canvasSize.height);

//   return (
//     <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.95)', zIndex: 99999,
//       display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 20 }}
//       onClick={onClose}>
//       <div style={{ background: '#0f172a', borderRadius: 20, border: '1px solid #1e3a5f',
//         width: '92vw', maxWidth: 950, maxHeight: '94vh', display: 'flex', flexDirection: 'column',
//         overflow: 'hidden', boxShadow: '0 40px 120px rgba(0,0,0,0.8)' }}
//         onClick={e => e.stopPropagation()}>

//         {/* Header */}
//         <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between',
//           padding: '16px 24px', borderBottom: '1px solid #1e293b' }}>
//           <div>
//             <div style={{ color: '#f1f5f9', fontWeight: 700, fontSize: 16 }}>📄 {template.name} (Filled)</div>
//             <div style={{ color: '#64748b', fontSize: 11, marginTop: 2 }}>
//               Your resume data has been applied · {pages.length} page{pages.length > 1 ? 's' : ''}
//             </div>
//           </div>
//           <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
//             {pages.length > 1 && (
//               <div style={{ display: 'flex', gap: 4 }}>
//                 {pages.map((_, i) => (
//                   <button key={i} onClick={() => setActiveP(i)}
//                     style={{ padding: '4px 10px', borderRadius: 6, border: 'none', cursor: 'pointer', fontSize: 12,
//                       background: activeP === i ? '#3b82f6' : '#334155', color: activeP === i ? '#fff' : '#94a3b8' }}>
//                     P{i + 1}
//                   </button>
//                 ))}
//               </div>
//             )}
//             <button onClick={onDownloadHTML}
//               style={{ padding: '8px 18px', background: '#8b5cf6', color: '#fff', border: 'none',
//                 borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
//               📄 HTML
//             </button>
//             <button onClick={onDownloadPDF}
//               style={{ padding: '8px 18px', background: '#10b981', color: '#fff', border: 'none',
//                 borderRadius: 8, cursor: 'pointer', fontWeight: 700, fontSize: 13 }}>
//               📑 Download PDF
//             </button>
//             <button onClick={onClose}
//               style={{ padding: '8px 14px', background: '#334155', color: '#f1f5f9', border: 'none', borderRadius: 8, cursor: 'pointer', fontSize: 12 }}>
//               ✕ Close
//             </button>
//           </div>
//         </div>

//         {/* Canvas */}
//         <div style={{ flex: 1, overflowY: 'auto', background: '#e2e8f0', padding: '40px 24px', display: 'flex', justifyContent: 'center' }}>
//           <div style={{
//             width: canvasSize.width * scale, height: canvasSize.height * scale,
//             background: background.image ? `url(${background.image}) center/cover` : (background.color || '#fff'),
//             position: 'relative', boxShadow: '0 24px 80px rgba(0,0,0,0.5)', flexShrink: 0,
//           }}>
//             {(filledPages[activeP] || [])
//               .filter(el => el.visible !== false)
//               .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//               .map(el => {
//                 const base = {
//                   position: 'absolute', left: el.x * scale, top: el.y * scale,
//                   width: el.width * scale, height: el.height * scale,
//                   transform: `rotate(${el.rotation || 0}deg)`, opacity: el.opacity ?? 1,
//                   zIndex: el.zIndex || 0, boxSizing: 'border-box',
//                 };
//                 if (el.type === 'text') {
//                   return (
//                     <div key={el.id} style={{
//                       ...base, fontFamily: el.fontFamily || 'Arial', fontSize: (el.fontSize || 12) * scale,
//                       fontWeight: el.fontWeight || '400', color: el.fontColor || '#1e293b',
//                       textAlign: el.textAlign || 'left', lineHeight: el.lineHeight || 1.5,
//                       backgroundColor: 'transparent',
//                       borderRadius: (el.borderRadius || 0) * scale, overflow: 'hidden',
//                       whiteSpace: 'pre-wrap', wordBreak: 'break-word',
//                       paddingTop: (el.paddingTop || 0) * scale, paddingRight: (el.paddingRight || 0) * scale,
//                       paddingBottom: (el.paddingBottom || 0) * scale, paddingLeft: (el.paddingLeft || 0) * scale,
//                     }}>
//                       {el.content}
//                     </div>
//                   );
//                 }
//                 if (el.type === 'shape') return (
//                   <div key={el.id} style={{ ...base, backgroundColor: el.fillColor || '#3b82f6',
//                     borderRadius: (el.borderRadius || 0) * scale,
//                     border: el.strokeWidth ? `${el.strokeWidth * scale}px solid ${el.strokeColor || '#000'}` : 'none' }} />
//                 );
//                 if (el.type === 'line') return <div key={el.id} style={{ ...base, backgroundColor: el.strokeColor || '#cbd5e1' }} />;
//                 if (el.type === 'image' && el.imageSrc) return (
//                   <div key={el.id} style={{ ...base, overflow: 'hidden', borderRadius: (el.borderRadius || 0) * scale }}>
//                     <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                   </div>
//                 );
//                 return null;
//               })}
//           </div>
//         </div>

//         <div style={{ padding: '10px 24px', borderTop: '1px solid #1e293b' }}>
//           <span style={{ color: '#64748b', fontSize: 11 }}>
//             ✅ Your resume data has been successfully applied. Click Download PDF to save.
//           </span>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Resume Upload Modal ──────────────────────────────────────
// function ResumeUploadModal({ template, onClose }) {
//   const [step, setStep] = useState('upload');
//   const [resumeFile, setResumeFile] = useState(null);
//   const [extractedData, setExtractedData] = useState(null);
//   const [filledElements, setFilledElements] = useState(null);
//   const [error, setError] = useState(null);
//   const [showPreview, setShowPreview] = useState(false);
//   const navigate = useNavigate();

//   const handleUpload = async () => {
//     if (!resumeFile) return;
//     setStep('processing');
//     setError(null);
//     try {
//       const fd = new FormData();
//       fd.append('resume', resumeFile);
//       const r1 = await fetch(`${API_URL}/api/extract-resume-data`, { method: 'POST', body: fd });
//       if (!r1.ok) throw new Error('Failed to extract resume data');
//       const { data } = await r1.json();
//       setExtractedData(data);

//       // flatten all pages into one element list for filling
//       const pages = template.pages && template.pages.length > 0
//         ? template.pages
//         : [template.elements || []];
//       const allEls = pages.flat();

//       const r2 = await fetch(`${API_URL}/api/fill-template`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({ elements: allEls, resumeData: data }),
//       });
//       if (!r2.ok) throw new Error('Failed to fill template');
//       const { elements: filled } = await r2.json();
//       setFilledElements(filled);
//       setStep('done');
//     } catch (e) {
//       setError(e.message);
//       setStep('upload');
//     }
//   };

//   const downloadPDF = async () => {
//     if (!filledElements) return;
    
//     toast.loading('Generating PDF...', { id: 'pdf-gen' });
    
//     try {
//       const pages = template.pages && template.pages.length > 0
//         ? template.pages
//         : [template.elements || []];
      
//       const filledMap = {};
//       filledElements.forEach(el => { filledMap[el.id] = el; });
      
//       const filledPages = pages.map(pg =>
//         pg.map(el => filledMap[el.id] || el)
//       );
      
//       const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;
      
//       // Create a temporary div to render the template for PDF generation
//       const tempDiv = document.createElement('div');
//       tempDiv.style.position = 'absolute';
//       tempDiv.style.left = '-9999px';
//       tempDiv.style.top = '-9999px';
//       document.body.appendChild(tempDiv);
      
//       const pdf = new jsPDF({
//         unit: 'px',
//         format: 'a4',
//         orientation: 'portrait'
//       });
      
//       let isFirstPage = true;
      
//       for (let i = 0; i < filledPages.length; i++) {
//         const pageDiv = document.createElement('div');
//         pageDiv.style.width = `${canvasSize.width}px`;
//         pageDiv.style.height = `${canvasSize.height}px`;
//         pageDiv.style.position = 'relative';
//         pageDiv.style.background = background.image ? `url(${background.image}) center/cover` : (background.color || '#ffffff');
//         pageDiv.style.backgroundColor = background.color || '#ffffff';
        
//         // Add elements to page
//         filledPages[i].forEach(el => {
//           if (el.visible === false) return;
          
//           const elDiv = document.createElement('div');
//           elDiv.style.position = 'absolute';
//           elDiv.style.left = `${el.x}px`;
//           elDiv.style.top = `${el.y}px`;
//           elDiv.style.width = `${el.width}px`;
//           elDiv.style.height = `${el.height}px`;
//           elDiv.style.transform = `rotate(${el.rotation || 0}deg)`;
//           elDiv.style.opacity = el.opacity ?? 1;
//           elDiv.style.zIndex = el.zIndex || 0;
//           elDiv.style.boxSizing = 'border-box';
          
//           if (el.type === 'text') {
//             elDiv.style.fontFamily = el.fontFamily || 'Arial';
//             elDiv.style.fontSize = `${el.fontSize || 12}px`;
//             elDiv.style.fontWeight = el.fontWeight || '400';
//             elDiv.style.color = el.fontColor || '#1e293b';
//             elDiv.style.textAlign = el.textAlign || 'left';
//             elDiv.style.lineHeight = el.lineHeight || 1.5;
//             elDiv.style.whiteSpace = 'pre-wrap';
//             elDiv.style.wordBreak = 'break-word';
//             elDiv.style.paddingTop = `${el.paddingTop || 0}px`;
//             elDiv.style.paddingRight = `${el.paddingRight || 0}px`;
//             elDiv.style.paddingBottom = `${el.paddingBottom || 0}px`;
//             elDiv.style.paddingLeft = `${el.paddingLeft || 0}px`;
//             elDiv.textContent = el.content || '';
//           } else if (el.type === 'shape') {
//             elDiv.style.backgroundColor = el.fillColor || '#3b82f6';
//             elDiv.style.borderRadius = `${el.borderRadius || 0}px`;
//             if (el.strokeWidth) {
//               elDiv.style.border = `${el.strokeWidth}px solid ${el.strokeColor || '#000'}`;
//             }
//           } else if (el.type === 'line') {
//             elDiv.style.backgroundColor = el.strokeColor || '#cbd5e1';
//           } else if (el.type === 'image' && el.imageSrc) {
//             const img = document.createElement('img');
//             img.src = el.imageSrc;
//             img.style.width = '100%';
//             img.style.height = '100%';
//             img.style.objectFit = 'cover';
//             elDiv.appendChild(img);
//           }
          
//           pageDiv.appendChild(elDiv);
//         });
        
//         tempDiv.appendChild(pageDiv);
        
//         // Wait for images to load
//         await new Promise(resolve => setTimeout(resolve, 500));
        
//         const canvas = await html2canvas(pageDiv, {
//           scale: 3,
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
        
//         // Clean up
//         tempDiv.removeChild(pageDiv);
//       }
      
//       document.body.removeChild(tempDiv);
      
//       pdf.save(`${template.name}_resume.pdf`);
//       toast.success('PDF downloaded successfully!', { id: 'pdf-gen' });
//     } catch (error) {
//       console.error('PDF generation error:', error);
//       toast.error('Failed to generate PDF', { id: 'pdf-gen' });
//     }
//   };

//   const downloadHTML = () => {
//     if (!filledElements) return;
    
//     const pages = template.pages && template.pages.length > 0
//       ? template.pages
//       : [template.elements || []];
    
//     const filledMap = {};
//     filledElements.forEach(el => { filledMap[el.id] = el; });
    
//     const filledPages = pages.map(pg =>
//       pg.map(el => filledMap[el.id] || el)
//     );
    
//     const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;
    
//     let htmlContent = `<!DOCTYPE html>
//     <html>
//     <head>
//       <meta charset="UTF-8">
//       <title>${template.name} - Resume</title>
//       <style>
//         * { margin: 0; padding: 0; box-sizing: border-box; }
//         body { background: #e2e8f0; padding: 40px 20px; font-family: Arial, sans-serif; }
//         .page {
//           width: ${canvasSize.width}px;
//           min-height: ${canvasSize.height}px;
//           background: ${background.image ? `url(${background.image}) center/cover` : (background.color || '#ffffff')};
//           position: relative;
//           margin: 0 auto 20px auto;
//           box-shadow: 0 10px 40px rgba(0,0,0,0.2);
//           page-break-after: always;
//         }
//         @media print {
//           body { background: white; padding: 0; }
//           .page { box-shadow: none; margin: 0; page-break-after: always; }
//         }
//       </style>
//     </head>
//     <body>`;
    
//     filledPages.forEach((pageElements, idx) => {
//       htmlContent += `<div class="page">`;
      
//       pageElements.forEach(el => {
//         if (el.visible === false) return;
        
//         let style = `
//           position: absolute;
//           left: ${el.x}px;
//           top: ${el.y}px;
//           width: ${el.width}px;
//           height: ${el.height}px;
//           transform: rotate(${el.rotation || 0}deg);
//           opacity: ${el.opacity ?? 1};
//           z-index: ${el.zIndex || 0};
//           box-sizing: border-box;
//         `;
        
//         if (el.type === 'text') {
//           style += `
//             font-family: ${el.fontFamily || 'Arial'};
//             font-size: ${el.fontSize || 12}px;
//             font-weight: ${el.fontWeight || '400'};
//             color: ${el.fontColor || '#1e293b'};
//             text-align: ${el.textAlign || 'left'};
//             line-height: ${el.lineHeight || 1.5};
//             white-space: pre-wrap;
//             word-break: break-word;
//             padding-top: ${el.paddingTop || 0}px;
//             padding-right: ${el.paddingRight || 0}px;
//             padding-bottom: ${el.paddingBottom || 0}px;
//             padding-left: ${el.paddingLeft || 0}px;
//           `;
//           htmlContent += `<div style="${style}">${(el.content || '').replace(/\n/g, '<br/>')}</div>`;
//         } else if (el.type === 'shape') {
//           style += `
//             background-color: ${el.fillColor || '#3b82f6'};
//             border-radius: ${el.borderRadius || 0}px;
//             ${el.strokeWidth ? `border: ${el.strokeWidth}px solid ${el.strokeColor || '#000'};` : ''}
//           `;
//           htmlContent += `<div style="${style}"></div>`;
//         } else if (el.type === 'line') {
//           style += `background-color: ${el.strokeColor || '#cbd5e1'};`;
//           htmlContent += `<div style="${style}"></div>`;
//         } else if (el.type === 'image' && el.imageSrc) {
//           htmlContent += `<div style="${style} overflow: hidden; border-radius: ${el.borderRadius || 0}px;">
//             <img src="${el.imageSrc}" style="width: 100%; height: 100%; object-fit: cover;" />
//           </div>`;
//         }
//       });
      
//       htmlContent += `</div>`;
//     });
    
//     htmlContent += `</body></html>`;
    
//     const blob = new Blob([htmlContent], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${template.name}_resume.html`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success('HTML downloaded!');
//   };

//   const handleViewResult = () => {
//     setShowPreview(true);
//   };

//   return (
//     <>
//       <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.8)', zIndex: 99998,
//         display: 'flex', alignItems: 'center', justifyContent: 'center' }}
//         onClick={onClose}>
//         <div style={{ background: '#1e293b', borderRadius: 20, padding: 40, maxWidth: 520, width: '90%',
//           border: '1px solid #334155', boxShadow: '0 40px 80px rgba(0,0,0,0.6)' }}
//           onClick={e => e.stopPropagation()}>

//           {step === 'upload' && (<>
//             <div style={{ fontSize: 40, marginBottom: 16, textAlign: 'center' }}>📄</div>
//             <h2 style={{ color: '#f1f5f9', margin: '0 0 8px', textAlign: 'center' }}>Upload Your Resume</h2>
//             <p style={{ color: '#94a3b8', textAlign: 'center', fontSize: 14, marginBottom: 24 }}>
//               We'll extract your data using AI and fill it into<br />
//               <strong style={{ color: '#38bdf8' }}>{template.name}</strong>
//             </p>

//             {template.placeholders?.length > 0 && (
//               <div style={{ background: 'rgba(56,189,248,0.08)', border: '1px solid rgba(56,189,248,0.2)',
//                 borderRadius: 12, padding: 16, marginBottom: 20 }}>
//                 <div style={{ fontSize: 12, fontWeight: 600, color: '#38bdf8', marginBottom: 8 }}>
//                   📌 Fields that will be filled:
//                 </div>
//                 <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
//                   {template.placeholders.map((p, i) => (
//                     <span key={i} style={{ fontSize: 10, background: 'rgba(56,189,248,0.15)', color: '#7dd3fc',
//                       padding: '3px 8px', borderRadius: 12, fontFamily: 'monospace' }}>{p}</span>
//                   ))}
//                 </div>
//               </div>
//             )}

//             <label style={{ display: 'block', padding: '20px', background: 'rgba(59,130,246,0.1)',
//               border: '2px dashed rgba(59,130,246,0.4)', borderRadius: 12, textAlign: 'center',
//               cursor: 'pointer', marginBottom: 16 }}>
//               {resumeFile
//                 ? <><div style={{ fontSize: 28, marginBottom: 8 }}>✅</div>
//                   <div style={{ color: '#60a5fa', fontWeight: 600 }}>{resumeFile.name}</div>
//                   <div style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>Click to change</div></>
//                 : <><div style={{ fontSize: 36, marginBottom: 8 }}>📁</div>
//                   <div style={{ color: '#60a5fa', fontWeight: 600 }}>Choose PDF File</div>
//                   <div style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>PDF format only</div></>
//               }
//               <input type="file" accept=".pdf" hidden onChange={e => setResumeFile(e.target.files[0])} />
//             </label>

//             {error && (
//               <div style={{ background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.3)',
//                 borderRadius: 8, padding: 12, color: '#fca5a5', fontSize: 13, marginBottom: 16 }}>
//                 {error}
//               </div>
//             )}

//             <div style={{ display: 'flex', gap: 10 }}>
//               <button onClick={onClose}
//                 style={{ flex: 1, padding: '12px', background: 'transparent', border: '1px solid #334155',
//                   borderRadius: 10, color: '#64748b', cursor: 'pointer', fontSize: 14 }}>
//                 Cancel
//               </button>
//               <button onClick={handleUpload} disabled={!resumeFile}
//                 style={{ flex: 2, padding: '12px', background: resumeFile ? '#3b82f6' : '#334155',
//                   color: '#fff', border: 'none', borderRadius: 10, cursor: resumeFile ? 'pointer' : 'default',
//                   fontSize: 14, fontWeight: 700, opacity: resumeFile ? 1 : 0.5 }}>
//                 🤖 Extract & Fill with AI
//               </button>
//             </div>
//           </>)}

//           {step === 'processing' && (
//             <div style={{ textAlign: 'center', padding: '20px 0' }}>
//               <div style={{ fontSize: 56, marginBottom: 20 }}>⚙️</div>
//               <h2 style={{ color: '#f1f5f9', marginBottom: 12 }}>Processing...</h2>
//               <div style={{ color: '#64748b', fontSize: 14, lineHeight: 1.8 }}>
//                 🔍 Extracting resume data with AI<br />
//                 📝 Mapping data to template fields<br />
//                 ✨ Filling your template...
//               </div>
//               <div style={{ marginTop: 24, height: 4, background: '#334155', borderRadius: 4, overflow: 'hidden' }}>
//                 <div style={{ height: '100%', background: 'linear-gradient(90deg,#3b82f6,#8b5cf6)',
//                   animation: 'progress 2s linear infinite', borderRadius: 4 }} />
//               </div>
//               <style>{`@keyframes progress { 0%{width:0%} 100%{width:100%} }`}</style>
//             </div>
//           )}

//           {step === 'done' && extractedData && (
//             <>
//               <div style={{ fontSize: 48, marginBottom: 16, textAlign: 'center' }}>🎉</div>
//               <h2 style={{ color: '#f1f5f9', margin: '0 0 8px', textAlign: 'center' }}>Template Filled!</h2>
//               <p style={{ color: '#94a3b8', textAlign: 'center', marginBottom: 20 }}>
//                 Resume data extracted and placed into your template.
//               </p>

//               <div style={{ background: 'rgba(16,185,129,0.08)', border: '1px solid rgba(16,185,129,0.2)',
//                 borderRadius: 12, padding: 16, marginBottom: 20, maxHeight: 200, overflowY: 'auto' }}>
//                 <div style={{ fontSize: 12, fontWeight: 600, color: '#10b981', marginBottom: 10 }}>✅ Extracted Data:</div>
//                 {Object.entries(extractedData).filter(([, v]) => v).map(([k, v]) => (
//                   <div key={k} style={{ marginBottom: 8 }}>
//                     <span style={{ fontSize: 10, color: '#38bdf8', fontFamily: 'monospace',
//                       background: 'rgba(56,189,248,0.1)', padding: '1px 6px', borderRadius: 4 }}>
//                       {'{{'}{k}{'}}'}
//                     </span>
//                     <span style={{ fontSize: 12, color: '#94a3b8', marginLeft: 8 }}>
//                       {String(v).slice(0, 60)}{String(v).length > 60 ? '...' : ''}
//                     </span>
//                   </div>
//                 ))}
//               </div>

//               <div style={{ display: 'flex', gap: 10 }}>
//                 <button onClick={onClose}
//                   style={{ flex: 1, padding: '12px', background: 'transparent', border: '1px solid #334155',
//                     borderRadius: 10, color: '#64748b', cursor: 'pointer', fontSize: 13 }}>
//                   Close
//                 </button>
//                 <button onClick={handleViewResult}
//                   style={{ flex: 2, padding: '12px', background: '#10b981', color: '#fff', border: 'none',
//                     borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 700 }}>
//                   👁 View & Download Result
//                 </button>
//               </div>
//             </>
//           )}
//         </div>
//       </div>
      
//       {showPreview && (
//         <ResumePreviewModal
//           template={template}
//           filledElements={filledElements}
//           onClose={() => setShowPreview(false)}
//           onDownloadPDF={downloadPDF}
//           onDownloadHTML={downloadHTML}
//         />
//       )}
//     </>
//   );
// }

// // ─── MAIN GALLERY ─────────────────────────────────────────────
// export default function TemplateGallery() {
//   const navigate = useNavigate();
//   const [templates, setTemplates] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [uploading, setUploading] = useState(false);
//   const [previewTemplate, setPreviewTemplate] = useState(null);
//   const [useTemplate, setUseTemplate] = useState(null);
//   const [filter, setFilter] = useState('all');

//   useEffect(() => { loadTemplates(); }, []);

//   const loadTemplates = () => {
//     try {
//       const saved = localStorage.getItem('tb_templates');
//       if (saved) setTemplates(JSON.parse(saved));
//     } catch (e) { console.error(e); }
//   };

//   const handleUpload = async (file) => {
//     if (!file) return;
//     setUploading(true);
//     const fd = new FormData();
//     fd.append('file', file);
//     try {
//       const res = await fetch(`${API_URL}/api/upload`, { method: 'POST', body: fd });
//       if (res.ok) {
//         const data = await res.json();
//         console.log('[Upload] Backend returned:', {
//           elementCount: data.elements?.length,
//           placeholders: data.placeholders,
//           templateName: data.templateName,
//         });
        
//         sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
//         navigate('/builder?mode=uploaded');
//       } else {
//         const err = await res.text();
//         alert('Upload failed: ' + err);
//       }
//     } catch (e) {
//       alert('Upload failed: ' + e.message);
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleEdit = (template, e) => {
//     e.stopPropagation();
//     navigate(`/builder?templateId=${template.id}`);
//   };

//   const handleDelete = (id, e) => {
//     e.stopPropagation();
//     if (window.confirm('Delete this template?')) {
//       const updated = templates.filter(t => t.id !== id);
//       localStorage.setItem('tb_templates', JSON.stringify(updated));
//       setTemplates(updated);
//       toast.success('Template deleted');
//     }
//   };

//   const handleDuplicate = (template, e) => {
//     e.stopPropagation();
//     const dup = {
//       ...template,
//       id: Date.now().toString(),
//       name: `${template.name} (Copy)`,
//       createdAt: new Date().toISOString(),
//     };
//     const updated = [...templates, dup];
//     localStorage.setItem('tb_templates', JSON.stringify(updated));
//     setTemplates(updated);
//     toast.success('Template duplicated');
//   };

//   const filtered = templates.filter(t => {
//     const matchSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
//     const matchFilter = filter === 'all' ? true
//       : filter === 'with-placeholders' ? (t.placeholders?.length > 0)
//         : filter === 'multi-page' ? (t.pageCount > 1 || t.pages?.length > 1)
//           : true;
//     return matchSearch && matchFilter;
//   });

//   return (
//     <div style={styles.root}>
//       <Toaster position="top-right" />
      
//       {previewTemplate && (
//         <TemplatePreviewModal
//           template={previewTemplate}
//           onClose={() => setPreviewTemplate(null)}
//           onUseTemplate={() => { setUseTemplate(previewTemplate); setPreviewTemplate(null); }}
//         />
//       )}

//       {useTemplate && (
//         <ResumeUploadModal
//           template={useTemplate}
//           onClose={() => setUseTemplate(null)}
//         />
//       )}

//       <div style={styles.container}>
//         {/* Header */}
//         <div style={styles.header}>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
//             <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
//             <div>
//               <h1 style={styles.title}>My Templates</h1>
//               <div style={{ color: '#64748b', fontSize: 12 }}>
//                 {templates.length} template{templates.length !== 1 ? 's' : ''} saved
//               </div>
//             </div>
//           </div>
//           <div style={styles.headerActions}>
//             <label style={styles.uploadBtn}>
//               {uploading ? '⚙️ Processing...' : '📄 Upload PDF'}
//               <input type="file" accept=".pdf,.png,.jpg,.jpeg" hidden
//                 onChange={e => handleUpload(e.target.files[0])} disabled={uploading} />
//             </label>
//             <button style={styles.newBtn} onClick={() => navigate('/builder?mode=new')}>
//               ✨ Create New
//             </button>
//           </div>
//         </div>

//         {/* Search & Filters */}
//         <div style={{ display: 'flex', gap: 12, marginBottom: 28, flexWrap: 'wrap', alignItems: 'center' }}>
//           <input type="text" placeholder="🔍 Search templates..."
//             value={searchTerm} onChange={e => setSearchTerm(e.target.value)}
//             style={styles.search} />
//           <div style={{ display: 'flex', gap: 8 }}>
//             {[['all', 'All'], ['with-placeholders', 'Has Placeholders'], ['multi-page', 'Multi-page']].map(([v, l]) => (
//               <button key={v} onClick={() => setFilter(v)}
//                 style={{
//                   padding: '7px 14px', borderRadius: 20, border: filter === v ? '1px solid rgba(56,189,248,0.4)' : '1px solid transparent',
//                   cursor: 'pointer', fontSize: 12,
//                   background: filter === v ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.05)',
//                   color: filter === v ? '#38bdf8' : '#94a3b8',
//                 }}>
//                 {l}
//               </button>
//             ))}
//           </div>
//         </div>

//         {/* Empty State */}
//         {templates.length === 0 ? (
//           <div style={styles.empty}>
//             <div style={{ fontSize: 64, marginBottom: 16 }}>📁</div>
//             <h3 style={{ color: '#f1f5f9', margin: '0 0 8px' }}>No templates yet</h3>
//             <p style={{ color: '#94a3b8', marginBottom: 24 }}>Upload a PDF or create a template from scratch</p>
//             <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
//               <label style={{ padding: '10px 24px', background: '#8b5cf6', color: '#fff', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>
//                 📄 Upload PDF
//                 <input type="file" accept=".pdf" hidden onChange={e => handleUpload(e.target.files[0])} />
//               </label>
//               <button onClick={() => navigate('/builder?mode=new')}
//                 style={{ padding: '10px 24px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer', fontWeight: 600 }}>
//                 ✨ Create New
//               </button>
//             </div>
//           </div>
//         ) : filtered.length === 0 ? (
//           <div style={{ textAlign: 'center', padding: 60, color: '#64748b' }}>
//             No templates match your search.
//           </div>
//         ) : (
//           <div style={styles.grid}>
//             {filtered.map(template => {
//               const firstPageEls = (template.pages && template.pages.length > 0)
//                 ? (template.pages[0] || [])
//                 : (template.elements || []);

//               return (
//                 <div key={template.id} style={styles.card}
//                   onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
//                   onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}>

//                   {/* Mini Canvas Preview */}
//                   <div style={{ height: 180, overflow: 'hidden', position: 'relative',
//                     background: template.background?.color || '#fff', cursor: 'pointer', borderRadius: '12px 12px 0 0' }}
//                     onClick={() => setPreviewTemplate(template)}>
//                     <div style={{ transform: 'scale(0.227)', transformOrigin: 'top left',
//                       width: 794, position: 'absolute', top: 0, left: 0, pointerEvents: 'none' }}>
//                       <div style={{ width: 794, background: template.background?.color || '#fff', position: 'relative', height: 794 }}>
//                         {firstPageEls
//                           .filter(el => el.visible !== false)
//                           .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                           .slice(0, 40)
//                           .map(el => {
//                             const base = {
//                               position: 'absolute', left: el.x, top: el.y, width: el.width, height: el.height,
//                               opacity: el.opacity ?? 1, zIndex: el.zIndex || 0, boxSizing: 'border-box',
//                             };
//                             if (el.type === 'text') return (
//                               <div key={el.id} style={{
//                                 ...base, fontFamily: el.fontFamily || 'Arial',
//                                 fontSize: el.fontSize || 12, fontWeight: el.fontWeight || '400',
//                                 color: el.fontColor || '#1e293b',
//                                 backgroundColor: el.isPlaceholder ? 'rgba(56,189,248,0.1)' : (el.backgroundColor || 'transparent'),
//                                 borderRadius: el.borderRadius || 0, overflow: 'hidden',
//                                 whiteSpace: 'pre-wrap', wordBreak: 'break-word',
//                                 border: el.isPlaceholder ? '1px dashed #38bdf8' : 'none',
//                                 paddingLeft: el.paddingLeft || 0, paddingTop: el.paddingTop || 0,
//                               }}>
//                                 {el.isPlaceholder ? fillDummyContent(el.content) : el.content}
//                               </div>
//                             );
//                             if (el.type === 'shape') return (
//                               <div key={el.id} style={{ ...base, backgroundColor: el.fillColor || '#3b82f6', borderRadius: el.borderRadius || 0 }} />
//                             );
//                             if (el.type === 'line') return (
//                               <div key={el.id} style={{ ...base, backgroundColor: el.strokeColor || '#cbd5e1' }} />
//                             );
//                             if (el.type === 'image' && el.imageSrc) return (
//                               <div key={el.id} style={{ ...base, overflow: 'hidden', borderRadius: el.borderRadius || 0 }}>
//                                 <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                               </div>
//                             );
//                             return null;
//                           })}
//                       </div>
//                     </div>

//                     {/* Overlay */}
//                     <div style={{ position: 'absolute', inset: 0,
//                       background: 'linear-gradient(to top,rgba(0,0,0,0.6) 0%,transparent 50%)',
//                       display: 'flex', alignItems: 'flex-end', padding: 12, justifyContent: 'space-between' }}>
//                       <div style={{ color: '#fff', fontSize: 11 }}>{firstPageEls.length} elements</div>
//                       <div style={{ display: 'flex', gap: 4 }}>
//                         {(template.pageCount > 1 || (template.pages?.length > 1)) && (
//                           <span style={{ background: 'rgba(139,92,246,0.8)', color: '#fff', fontSize: 10,
//                             padding: '2px 8px', borderRadius: 12, fontWeight: 600 }}>
//                             📄 {template.pages?.length || template.pageCount} pages
//                           </span>
//                         )}
//                         {template.placeholders?.length > 0 && (
//                           <span style={{ background: 'rgba(56,189,248,0.8)', color: '#fff', fontSize: 10,
//                             padding: '2px 8px', borderRadius: 12 }}>
//                             📌 {template.placeholders.length} fields
//                           </span>
//                         )}
//                       </div>
//                     </div>
//                   </div>

//                   {/* Info */}
//                   <div style={styles.info}>
//                     <h3 style={styles.templateName}>{template.name}</h3>
//                     <p style={styles.templateDate}>{new Date(template.createdAt).toLocaleDateString()}</p>
//                     {template.placeholders?.length > 0 && (
//                       <div style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 6 }}>
//                         {template.placeholders.slice(0, 3).map((p, i) => (
//                           <span key={i} style={{ fontSize: 9, background: 'rgba(56,189,248,0.15)', color: '#7dd3fc',
//                             padding: '2px 7px', borderRadius: 12, fontFamily: 'monospace' }}>{p}</span>
//                         ))}
//                         {template.placeholders.length > 3 && (
//                           <span style={{ fontSize: 9, color: '#64748b' }}>+{template.placeholders.length - 3} more</span>
//                         )}
//                       </div>
//                     )}
//                   </div>

//                   {/* Actions */}
//                   <div style={styles.actions}>
//                     <button style={styles.previewBtn} onClick={() => setPreviewTemplate(template)}>👁 Preview</button>
//                     {template.placeholders?.length > 0 && (
//                       <button style={styles.useBtn} onClick={() => setUseTemplate(template)}>🚀 Use</button>
//                     )}
//                     <button style={styles.editBtn} onClick={e => handleEdit(template, e)}>✏️</button>
//                     <button style={styles.dupBtn} onClick={e => handleDuplicate(template, e)}>⧉</button>
//                     <button style={styles.deleteBtn} onClick={e => handleDelete(template.id, e)}>🗑</button>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// const styles = {
//   root: { minHeight: '100vh', background: 'linear-gradient(135deg,#0f172a 0%,#1e293b 100%)' },
//   container: { maxWidth: 1300, margin: '0 auto', padding: 32 },
//   header: { display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 },
//   logo: { fontSize: 36, cursor: 'pointer', color: '#38bdf8' },
//   title: { fontSize: 26, color: '#f1f5f9', margin: 0 },
//   headerActions: { display: 'flex', gap: 12 },
//   uploadBtn: { padding: '9px 18px', background: '#8b5cf6', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 },
//   newBtn: { padding: '9px 18px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer', fontSize: 14, fontWeight: 600 },
//   search: { flex: 1, maxWidth: 300, padding: '9px 16px', background: 'rgba(255,255,255,0.06)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 12, color: '#f1f5f9', outline: 'none', fontSize: 13 },
//   empty: { textAlign: 'center', padding: '80px 40px', background: 'rgba(255,255,255,0.03)', borderRadius: 24, color: '#94a3b8' },
//   grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 20 },
//   card: { background: 'rgba(255,255,255,0.05)', borderRadius: 14, border: '1px solid rgba(255,255,255,0.08)', overflow: 'hidden', transition: 'transform 0.2s, box-shadow 0.2s', boxShadow: '0 4px 20px rgba(0,0,0,0.2)' },
//   info: { padding: '14px 16px 8px' },
//   templateName: { fontSize: 15, color: '#f1f5f9', margin: '0 0 4px', fontWeight: 600 },
//   templateDate: { fontSize: 11, color: '#64748b', margin: 0 },
//   actions: { display: 'flex', gap: 6, padding: '10px 12px 14px' },
//   previewBtn: { flex: 2, padding: '7px', background: 'rgba(99,102,241,0.2)', color: '#a5b4fc', border: '1px solid rgba(99,102,241,0.3)', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 },
//   useBtn: { flex: 2, padding: '7px', background: 'rgba(16,185,129,0.2)', color: '#6ee7b7', border: '1px solid rgba(16,185,129,0.3)', borderRadius: 8, cursor: 'pointer', fontSize: 12, fontWeight: 600 },
//   editBtn: { flex: 1, padding: '7px', background: 'rgba(59,130,246,0.2)', color: '#60a5fa', border: '1px solid rgba(59,130,246,0.3)', borderRadius: 8, cursor: 'pointer', fontSize: 12 },
//   dupBtn: { flex: 1, padding: '7px', background: 'rgba(245,158,11,0.15)', color: '#fbbf24', border: '1px solid rgba(245,158,11,0.3)', borderRadius: 8, cursor: 'pointer', fontSize: 12 },
//   deleteBtn: { flex: 1, padding: '7px', background: 'rgba(239,68,68,0.15)', color: '#f87171', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, cursor: 'pointer', fontSize: 12 },
// };







// // pages/TemplateGallery.jsx
// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import html2canvas from 'html2canvas';
// import jsPDF from 'jspdf';
// import toast, { Toaster } from 'react-hot-toast';

// const API_URL = 'http://localhost:8000';

// const DUMMY_DATA = {
//   '{{name}}': 'Alexandra Johnson',
//   '{{title}}': 'Senior Full-Stack Engineer',
//   '{{contact}}': 'alex.johnson@email.com | +1 (555) 234-5678 | San Francisco, CA',
//   '{{professional_summary}}': 'Results-driven software engineer with 7+ years of experience building scalable web applications.',
//   '{{skills}}': 'JavaScript, TypeScript, React, Node.js, Python, FastAPI, PostgreSQL, Docker, AWS',
//   '{{experience}}': 'Senior Software Engineer — Stripe (2021–Present)\n• Led migration of payment processing service\n• Reduced API latency by 40%',
//   '{{education}}': 'B.S. Computer Science — Stanford University (2014–2018)\nGPA: 3.9/4.0',
//   '{{projects}}': 'OpenReview Platform — Open-source code review tool with 3k+ GitHub stars',
//   '{{certifications}}': 'AWS Solutions Architect Professional (2023)',
//   '{{languages}}': 'English (Native) | Spanish (Professional)',
//   '{{content}}': 'Additional information',
//   '{{section}}': 'Section content',
//   '{{preamble}}': 'Preamble content',
// };

// function fillDummyContent(content) {
//   if (!content) return '';
//   return Object.entries(DUMMY_DATA).reduce((t, [k, v]) => t.replace(new RegExp(k, 'g'), v), content);
// }

// // ─── Template Preview Modal ───────────────────────────────────
// function TemplatePreviewModal({ template, onClose, onUseTemplate }) {
//   const [activeP, setActiveP] = useState(0);
//   if (!template) return null;

//   const pages = template.pages && template.pages.length > 0
//     ? template.pages
//     : [template.elements || []];

//   const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;
//   const scale = Math.min(550 / canvasSize.width, 650 / canvasSize.height);

//   return (
//     <div style={previewStyles.overlay} onClick={onClose}>
//       <div style={previewStyles.modal} onClick={e => e.stopPropagation()}>
//         <div style={previewStyles.modalHeader}>
//           <div>
//             <div style={previewStyles.modalTitle}>👁 {template.name}</div>
//             <div style={previewStyles.modalSubtitle}>
//               {pages.length} page{pages.length > 1 ? 's' : ''} · {template.placeholders?.length || 0} placeholders
//             </div>
//           </div>
//           <div style={previewStyles.modalActions}>
//             {pages.length > 1 && (
//               <div style={previewStyles.pageButtons}>
//                 {pages.map((_, i) => (
//                   <button key={i} onClick={() => setActiveP(i)} style={{
//                     ...previewStyles.pageBtn,
//                     background: activeP === i ? '#3b82f6' : '#334155'
//                   }}>P{i + 1}</button>
//                 ))}
//               </div>
//             )}
//             <button onClick={onUseTemplate} style={previewStyles.useBtn}>🚀 Use Template</button>
//             <button onClick={onClose} style={previewStyles.closeBtn}>✕ Close</button>
//           </div>
//         </div>
//         <div style={previewStyles.previewContent}>
//           <div style={{
//             width: canvasSize.width * scale,
//             minHeight: canvasSize.height * scale,
//             background: background.image ? `url(${background.image}) center/cover` : (background.color || '#fff'),
//             position: 'relative',
//             boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
//           }}>
//             {(pages[activeP] || [])
//               .filter(el => el.visible !== false)
//               .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//               .map(el => {
//                 const base = {
//                   position: 'absolute',
//                   left: el.x * scale,
//                   top: el.y * scale,
//                   width: el.width * scale,
//                   height: el.height * scale,
//                   transform: `rotate(${el.rotation || 0}deg)`,
//                   opacity: el.opacity ?? 1,
//                   zIndex: el.zIndex || 0,
//                   boxSizing: 'border-box',
//                 };
//                 if (el.type === 'text') {
//                   const filled = el.isPlaceholder ? fillDummyContent(el.content) : el.content;
//                   return (
//                     <div key={el.id} style={{
//                       ...base,
//                       fontFamily: el.fontFamily || 'Arial',
//                       fontSize: (el.fontSize || 12) * scale,
//                       fontWeight: el.fontWeight || '400',
//                       color: el.fontColor || '#1e293b',
//                       textAlign: el.textAlign || 'left',
//                       lineHeight: el.lineHeight || 1.5,
//                       whiteSpace: 'pre-wrap',
//                       wordBreak: 'break-word',
//                       overflow: 'hidden',
//                     }}>
//                       {filled}
//                     </div>
//                   );
//                 }
//                 if (el.type === 'shape') return <div key={el.id} style={{ ...base, backgroundColor: el.fillColor || '#3b82f6', borderRadius: el.borderRadius || 0 }} />;
//                 if (el.type === 'line') return <div key={el.id} style={{ ...base, backgroundColor: el.strokeColor || '#cbd5e1' }} />;
//                 if (el.type === 'image' && el.imageSrc) return (
//                   <div key={el.id} style={{ ...base, overflow: 'hidden', borderRadius: el.borderRadius || 0 }}>
//                     <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                   </div>
//                 );
//                 return null;
//               })}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Resume Filler Modal (Step 4: Upload resume to fill template) ───────────────────
// function ResumeFillerModal({ template, onClose, onComplete }) {
//   const [step, setStep] = useState('upload'); // upload, processing, preview
//   const [resumeFile, setResumeFile] = useState(null);
//   const [filledTemplate, setFilledTemplate] = useState(null);
//   const [error, setError] = useState(null);
//   const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
//   const previewRef = useRef(null);

//   const handleExtractAndFill = async () => {
//     if (!resumeFile) return;
    
//     setStep('processing');
//     setError(null);
    
//     try {
//       // Step 1: Extract resume data using OpenAI
//       const formData = new FormData();
//       formData.append('resume', resumeFile);
      
//       const extractRes = await fetch(`${API_URL}/api/extract-resume-data`, {
//         method: 'POST',
//         body: formData,
//       });
      
//       if (!extractRes.ok) throw new Error('Failed to extract resume data');
//       const { data: extractedData } = await extractRes.json();
      
//       console.log('[ResumeFiller] Extracted data:', extractedData);
      
//       // Step 2: Fill template placeholders with extracted data
//       const pages = template.pages && template.pages.length > 0
//         ? template.pages
//         : [template.elements || []];
//       const allElements = pages.flat();
      
//       const fillRes = await fetch(`${API_URL}/api/fill-template`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           elements: allElements,
//           resumeData: extractedData,
//         }),
//       });
      
//       if (!fillRes.ok) throw new Error('Failed to fill template');
//       const { elements: filledElements } = await fillRes.json();
      
//       // Step 3: Reconstruct pages with filled content
//       const filledMap = {};
//       filledElements.forEach(el => { filledMap[el.id] = el; });
      
//       const filledPages = pages.map(page =>
//         page.map(el => filledMap[el.id] || el)
//       );
      
//       setFilledTemplate({
//         ...template,
//         pages: filledPages,
//         elements: filledElements,
//         extractedData: extractedData,
//       });
      
//       setStep('preview');
//       toast.success('Resume data successfully applied to template!');
      
//     } catch (err) {
//       console.error('[ResumeFiller] Error:', err);
//       setError(err.message);
//       setStep('upload');
//       toast.error('Failed to process resume: ' + err.message);
//     }
//   };

//   const downloadAsPDF = async () => {
//     if (!filledTemplate || !previewRef.current) return;
    
//     setIsGeneratingPDF(true);
//     toast.loading('Generating PDF...', { id: 'pdf-gen' });
    
//     try {
//       const pages = filledTemplate.pages;
//       const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate;
      
//       const pdf = new jsPDF({
//         unit: 'px',
//         format: 'a4',
//         orientation: 'portrait'
//       });
      
//       let isFirstPage = true;
      
//       for (let i = 0; i < pages.length; i++) {
//         // Get the preview element for this page
//         const pageElement = previewRef.current.querySelector(`[data-page="${i}"]`);
//         if (!pageElement) continue;
        
//         const canvas = await html2canvas(pageElement, {
//           scale: 3,
//           useCORS: true,
//           logging: false,
//           backgroundColor: '#ffffff',
//         });
        
//         const imgData = canvas.toDataURL('image/png');
//         const imgWidth = pdf.internal.pageSize.getWidth();
//         const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
//         if (!isFirstPage) pdf.addPage();
//         pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight, undefined, 'FAST');
//         isFirstPage = false;
//       }
      
//       pdf.save(`${template.name.replace(/[^a-z0-9]/gi, '_')}_resume.pdf`);
//       toast.success('PDF downloaded successfully!', { id: 'pdf-gen' });
      
//       // Call onComplete to notify parent
//       if (onComplete) onComplete(filledTemplate);
      
//     } catch (error) {
//       console.error('PDF generation error:', error);
//       toast.error('Failed to generate PDF', { id: 'pdf-gen' });
//     } finally {
//       setIsGeneratingPDF(false);
//     }
//   };

//   const downloadAsHTML = () => {
//     if (!filledTemplate) return;
    
//     const pages = filledTemplate.pages;
//     const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate;
    
//     let htmlContent = `<!DOCTYPE html>
//     <html>
//     <head>
//       <meta charset="UTF-8">
//       <title>${template.name} - Resume</title>
//       <style>
//         * { margin: 0; padding: 0; box-sizing: border-box; }
//         body { background: #e2e8f0; padding: 40px 20px; font-family: Arial, sans-serif; }
//         .page {
//           width: ${canvasSize.width}px;
//           min-height: ${canvasSize.height}px;
//           background: ${background.image ? `url(${background.image}) center/cover` : (background.color || '#fff')};
//           position: relative;
//           margin: 0 auto 20px auto;
//           box-shadow: 0 10px 40px rgba(0,0,0,0.2);
//           page-break-after: always;
//         }
//         @media print {
//           body { background: white; padding: 0; }
//           .page { box-shadow: none; margin: 0; page-break-after: always; }
//         }
//       </style>
//     </head>
//     <body>`;
    
//     pages.forEach((pageElements, idx) => {
//       htmlContent += `<div class="page">`;
//       pageElements.forEach(el => {
//         if (el.visible === false) return;
        
//         let style = `
//           position: absolute;
//           left: ${el.x}px;
//           top: ${el.y}px;
//           width: ${el.width}px;
//           height: ${el.height}px;
//           transform: rotate(${el.rotation || 0}deg);
//           opacity: ${el.opacity ?? 1};
//           z-index: ${el.zIndex || 0};
//           box-sizing: border-box;
//         `;
        
//         if (el.type === 'text') {
//           style += `
//             font-family: ${el.fontFamily || 'Arial'};
//             font-size: ${el.fontSize || 12}px;
//             font-weight: ${el.fontWeight || '400'};
//             color: ${el.fontColor || '#1e293b'};
//             text-align: ${el.textAlign || 'left'};
//             line-height: ${el.lineHeight || 1.5};
//             white-space: pre-wrap;
//             word-break: break-word;
//             padding: ${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px;
//           `;
//           htmlContent += `<div style="${style}">${(el.content || '').replace(/\n/g, '<br/>')}</div>`;
//         } else if (el.type === 'shape') {
//           style += `
//             background-color: ${el.fillColor || '#3b82f6'};
//             border-radius: ${el.borderRadius || 0}px;
//             ${el.strokeWidth ? `border: ${el.strokeWidth}px solid ${el.strokeColor || '#000'};` : ''}
//           `;
//           htmlContent += `<div style="${style}"></div>`;
//         } else if (el.type === 'line') {
//           style += `background-color: ${el.strokeColor || '#cbd5e1'};`;
//           htmlContent += `<div style="${style}"></div>`;
//         } else if (el.type === 'image' && el.imageSrc) {
//           htmlContent += `<div style="${style} overflow: hidden; border-radius: ${el.borderRadius || 0}px;">
//             <img src="${el.imageSrc}" style="width: 100%; height: 100%; object-fit: cover;" />
//           </div>`;
//         }
//       });
//       htmlContent += `</div>`;
//     });
    
//     htmlContent += `</body></html>`;
    
//     const blob = new Blob([htmlContent], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${template.name.replace(/[^a-z0-9]/gi, '_')}_resume.html`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success('HTML downloaded!');
//   };

//   const handlePrint = () => {
//     window.print();
//   };

//   const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate || template;
//   const pages = filledTemplate?.pages || [];

//   return (
//     <div style={fillerStyles.overlay} onClick={() => step === 'upload' && onClose()}>
//       <div style={fillerStyles.modal} onClick={e => e.stopPropagation()}>
        
//         {step === 'upload' && (
//           <>
//             <div style={fillerStyles.modalHeader}>
//               <div>
//                 <div style={fillerStyles.modalTitle}>📄 Upload Your Resume</div>
//                 <div style={fillerStyles.modalSubtitle}>
//                   Fill <strong>{template.name}</strong> with your actual resume data
//                 </div>
//               </div>
//               <button onClick={onClose} style={fillerStyles.iconBtn}>✕</button>
//             </div>
            
//             <div style={fillerStyles.modalBody}>
//               {template.placeholders?.length > 0 && (
//                 <div style={fillerStyles.placeholdersBox}>
//                   <div style={fillerStyles.placeholdersTitle}>📌 Template Placeholders to Fill:</div>
//                   <div style={fillerStyles.placeholdersList}>
//                     {template.placeholders.map((p, i) => (
//                       <span key={i} style={fillerStyles.placeholderTag}>{p}</span>
//                     ))}
//                   </div>
//                 </div>
//               )}
              
//               <label style={fillerStyles.uploadArea}>
//                 {resumeFile ? (
//                   <>
//                     <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
//                     <div style={{ color: '#60a5fa', fontWeight: 600 }}>{resumeFile.name}</div>
//                     <div style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>Click to change</div>
//                   </>
//                 ) : (
//                   <>
//                     <div style={{ fontSize: 48, marginBottom: 12 }}>📁</div>
//                     <div style={{ color: '#60a5fa', fontWeight: 600, marginBottom: 4 }}>Choose Resume (PDF)</div>
//                     <div style={{ color: '#64748b', fontSize: 12 }}>AI will extract your data</div>
//                   </>
//                 )}
//                 <input type="file" accept=".pdf" hidden onChange={e => setResumeFile(e.target.files[0])} />
//               </label>
              
//               {error && (
//                 <div style={fillerStyles.errorBox}>
//                   {error}
//                 </div>
//               )}
//             </div>
            
//             <div style={fillerStyles.modalFooter}>
//               <button onClick={onClose} style={fillerStyles.cancelBtn}>Cancel</button>
//               <button 
//                 onClick={handleExtractAndFill} 
//                 disabled={!resumeFile}
//                 style={{
//                   ...fillerStyles.primaryBtn,
//                   opacity: resumeFile ? 1 : 0.5,
//                   cursor: resumeFile ? 'pointer' : 'default'
//                 }}
//               >
//                 🤖 Extract Resume Data & Fill Template
//               </button>
//             </div>
//           </>
//         )}
        
//         {step === 'processing' && (
//           <>
//             <div style={fillerStyles.modalBody}>
//               <div style={fillerStyles.processingContainer}>
//                 <div style={{ fontSize: 64, marginBottom: 24 }}>⚙️</div>
//                 <h3 style={{ color: '#f1f5f9', marginBottom: 12 }}>Processing Your Resume...</h3>
//                 <div style={fillerStyles.processingSteps}>
//                   <div style={fillerStyles.step}>🔍 Extracting data with AI</div>
//                   <div style={fillerStyles.step}>📝 Matching content to template placeholders</div>
//                   <div style={fillerStyles.step}>✨ Filling your template</div>
//                 </div>
//                 <div style={fillerStyles.progressBar}>
//                   <div style={fillerStyles.progressFill}></div>
//                 </div>
//               </div>
//             </div>
//           </>
//         )}
        
//         {step === 'preview' && filledTemplate && (
//           <>
//             <div style={fillerStyles.modalHeader}>
//               <div>
//                 <div style={fillerStyles.modalTitle}>🎉 Template Filled Successfully!</div>
//                 <div style={fillerStyles.modalSubtitle}>
//                   Your resume data has been placed in {template.placeholders?.length || 0} placeholders
//                 </div>
//               </div>
//               <button onClick={onClose} style={fillerStyles.iconBtn}>✕</button>
//             </div>
            
//             <div style={fillerStyles.previewScrollArea} ref={previewRef}>
//               {pages.map((pageElements, pageIndex) => (
//                 <div
//                   key={pageIndex}
//                   data-page={pageIndex}
//                   style={{
//                     width: canvasSize.width,
//                     minHeight: canvasSize.height,
//                     background: background.image ? `url(${background.image}) center/cover` : (background.color || '#fff'),
//                     position: 'relative',
//                     margin: '0 auto 20px auto',
//                     boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
//                     pageBreakAfter: pages.length > 1 ? 'always' : 'auto',
//                   }}
//                 >
//                   {pageElements
//                     .filter(el => el.visible !== false)
//                     .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                     .map(el => {
//                       const baseStyle = {
//                         position: 'absolute',
//                         left: el.x,
//                         top: el.y,
//                         width: el.width,
//                         height: el.height,
//                         transform: `rotate(${el.rotation || 0}deg)`,
//                         opacity: el.opacity ?? 1,
//                         zIndex: el.zIndex || 0,
//                         boxSizing: 'border-box',
//                       };
                      
//                       if (el.type === 'text') {
//                         return (
//                           <div
//                             key={el.id}
//                             style={{
//                               ...baseStyle,
//                               fontFamily: el.fontFamily || 'Arial',
//                               fontSize: el.fontSize || 12,
//                               fontWeight: el.fontWeight || '400',
//                               color: el.fontColor || '#1e293b',
//                               textAlign: el.textAlign || 'left',
//                               lineHeight: el.lineHeight || 1.5,
//                               letterSpacing: el.letterSpacing || 0,
//                               backgroundColor: el.backgroundColor || 'transparent',
//                               borderRadius: el.borderRadius || 0,
//                               whiteSpace: 'pre-wrap',
//                               wordBreak: 'break-word',
//                               overflow: 'hidden',
//                               padding: `${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px`,
//                             }}
//                           >
//                             {el.content}
//                           </div>
//                         );
//                       }
                      
//                       if (el.type === 'shape') {
//                         return (
//                           <div
//                             key={el.id}
//                             style={{
//                               ...baseStyle,
//                               backgroundColor: el.fillColor || '#3b82f6',
//                               borderRadius: el.borderRadius || 0,
//                               border: el.strokeWidth ? `${el.strokeWidth}px solid ${el.strokeColor || '#000'}` : 'none',
//                             }}
//                           />
//                         );
//                       }
                      
//                       if (el.type === 'line') {
//                         return (
//                           <div
//                             key={el.id}
//                             style={{
//                               ...baseStyle,
//                               backgroundColor: el.strokeColor || '#cbd5e1',
//                             }}
//                           />
//                         );
//                       }
                      
//                       if (el.type === 'image' && el.imageSrc) {
//                         return (
//                           <div
//                             key={el.id}
//                             style={{
//                               ...baseStyle,
//                               overflow: 'hidden',
//                               borderRadius: el.borderRadius || 0,
//                             }}
//                           >
//                             <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                           </div>
//                         );
//                       }
                      
//                       return null;
//                     })}
//                 </div>
//               ))}
//             </div>
            
//             {filledTemplate.extractedData && (
//               <div style={fillerStyles.extractedDataBox}>
//                 <div style={fillerStyles.extractedDataTitle}>✅ Extracted from your resume:</div>
//                 <div style={fillerStyles.extractedDataList}>
//                   {Object.entries(filledTemplate.extractedData)
//                     .filter(([, v]) => v && String(v).trim())
//                     .map(([k, v]) => (
//                       <div key={k} style={fillerStyles.dataItem}>
//                         <span style={fillerStyles.dataKey}>{'{{'}{k}{'}}'}</span>
//                         <span style={fillerStyles.dataValue}>{String(v).slice(0, 50)}...</span>
//                       </div>
//                     ))}
//                 </div>
//               </div>
//             )}
            
//             <div style={fillerStyles.modalFooter}>
//               <button onClick={onClose} style={fillerStyles.cancelBtn}>Close</button>
//               <button onClick={downloadAsHTML} style={fillerStyles.secondaryBtn}>📄 HTML</button>
//               <button onClick={handlePrint} style={fillerStyles.printBtn}>🖨️ Print</button>
//               <button 
//                 onClick={downloadAsPDF} 
//                 disabled={isGeneratingPDF}
//                 style={{
//                   ...fillerStyles.pdfBtn,
//                   opacity: isGeneratingPDF ? 0.7 : 1,
//                 }}
//               >
//                 {isGeneratingPDF ? '⏳ Generating...' : '📑 Download PDF'}
//               </button>
//             </div>
//           </>
//         )}
        
//         <style>{`
//           @media print {
//             body * {
//               visibility: hidden;
//             }
//             [data-page], [data-page] * {
//               visibility: visible;
//             }
//             [data-page] {
//               position: absolute;
//               top: 0;
//               left: 0;
//               width: 100%;
//               margin: 0;
//               page-break-after: always;
//             }
//           }
//         `}</style>
//       </div>
//     </div>
//   );
// }

// // ─── MAIN GALLERY COMPONENT ───────────────────────────────────
// export default function TemplateGallery() {
//   const navigate = useNavigate();
//   const [templates, setTemplates] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [uploading, setUploading] = useState(false);
//   const [previewTemplate, setPreviewTemplate] = useState(null);
//   const [selectedTemplateForFill, setSelectedTemplateForFill] = useState(null);
//   const [filter, setFilter] = useState('all');

//   useEffect(() => {
//     loadTemplates();
//   }, []);

//   const loadTemplates = () => {
//     try {
//       const saved = localStorage.getItem('tb_templates');
//       if (saved) {
//         const parsed = JSON.parse(saved);
//         setTemplates(parsed);
//       }
//     } catch (e) {
//       console.error('Failed to load templates:', e);
//     }
//   };

//   const handleUploadTemplate = async (file) => {
//     if (!file) return;
//     setUploading(true);
//     const fd = new FormData();
//     fd.append('file', file);
    
//     try {
//       const res = await fetch(`${API_URL}/api/upload`, { method: 'POST', body: fd });
//       if (res.ok) {
//         const data = await res.json();
//         sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
//         navigate('/builder?mode=uploaded');
//       } else {
//         const err = await res.text();
//         toast.error('Upload failed: ' + err);
//       }
//     } catch (e) {
//       toast.error('Upload failed: ' + e.message);
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleEditTemplate = (template, e) => {
//     e.stopPropagation();
//     navigate(`/builder?templateId=${template.id}`);
//   };

//   const handleDeleteTemplate = (id, e) => {
//     e.stopPropagation();
//     if (window.confirm('Delete this template?')) {
//       const updated = templates.filter(t => t.id !== id);
//       localStorage.setItem('tb_templates', JSON.stringify(updated));
//       setTemplates(updated);
//       toast.success('Template deleted');
//     }
//   };

//   const handleDuplicateTemplate = (template, e) => {
//     e.stopPropagation();
//     const dup = {
//       ...template,
//       id: Date.now().toString(),
//       name: `${template.name} (Copy)`,
//       createdAt: new Date().toISOString(),
//     };
//     const updated = [...templates, dup];
//     localStorage.setItem('tb_templates', JSON.stringify(updated));
//     setTemplates(updated);
//     toast.success('Template duplicated');
//   };

//   const handleUseTemplate = (template) => {
//     setSelectedTemplateForFill(template);
//   };

//   const filteredTemplates = templates.filter(t => {
//     const matchSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
//     const matchFilter = filter === 'all' ? true
//       : filter === 'with-placeholders' ? (t.placeholders?.length > 0)
//       : filter === 'multi-page' ? (t.pageCount > 1 || t.pages?.length > 1)
//       : true;
//     return matchSearch && matchFilter;
//   });

//   return (
//     <div style={styles.root}>
//       <Toaster position="top-right" />
      
//       {previewTemplate && (
//         <TemplatePreviewModal
//           template={previewTemplate}
//           onClose={() => setPreviewTemplate(null)}
//           onUseTemplate={() => handleUseTemplate(previewTemplate)}
//         />
//       )}
      
//       {selectedTemplateForFill && (
//         <ResumeFillerModal
//           template={selectedTemplateForFill}
//           onClose={() => setSelectedTemplateForFill(null)}
//           onComplete={(filledTemplate) => {
//             console.log('Template filled successfully:', filledTemplate);
//           }}
//         />
//       )}
      
//       <div style={styles.container}>
//         <div style={styles.header}>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
//             <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
//             <div>
//               <h1 style={styles.title}>My Templates</h1>
//               <div style={styles.subtitle}>
//                 {templates.length} template{templates.length !== 1 ? 's' : ''} saved
//               </div>
//             </div>
//           </div>
//           <div style={styles.headerActions}>
//             <label style={styles.uploadBtn}>
//               {uploading ? '⚙️ Processing...' : '📄 Upload Template'}
//               <input type="file" accept=".pdf,.png,.jpg,.jpeg" hidden onChange={e => handleUploadTemplate(e.target.files[0])} disabled={uploading} />
//             </label>
//             <button style={styles.newBtn} onClick={() => navigate('/builder?mode=new')}>
//               ✨ Create New
//             </button>
//           </div>
//         </div>
        
//         <div style={styles.searchSection}>
//           <input
//             type="text"
//             placeholder="🔍 Search templates..."
//             value={searchTerm}
//             onChange={e => setSearchTerm(e.target.value)}
//             style={styles.searchInput}
//           />
//           <div style={styles.filterButtons}>
//             {[
//               ['all', 'All Templates'],
//               ['with-placeholders', 'Has Placeholders'],
//               ['multi-page', 'Multi-Page']
//             ].map(([value, label]) => (
//               <button
//                 key={value}
//                 onClick={() => setFilter(value)}
//                 style={{
//                   ...styles.filterBtn,
//                   background: filter === value ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.05)',
//                   borderColor: filter === value ? 'rgba(56,189,248,0.4)' : 'transparent',
//                   color: filter === value ? '#38bdf8' : '#94a3b8',
//                 }}
//               >
//                 {label}
//               </button>
//             ))}
//           </div>
//         </div>
        
//         {templates.length === 0 ? (
//           <div style={styles.emptyState}>
//             <div style={styles.emptyIcon}>📁</div>
//             <h3 style={styles.emptyTitle}>No templates yet</h3>
//             <p style={styles.emptyText}>Upload a PDF template or create one from scratch</p>
//             <div style={styles.emptyActions}>
//               <label style={styles.emptyUploadBtn}>
//                 📄 Upload PDF Template
//                 <input type="file" accept=".pdf" hidden onChange={e => handleUploadTemplate(e.target.files[0])} />
//               </label>
//               <button style={styles.emptyCreateBtn} onClick={() => navigate('/builder?mode=new')}>
//                 ✨ Create New Template
//               </button>
//             </div>
//           </div>
//         ) : filteredTemplates.length === 0 ? (
//           <div style={styles.noResults}>
//             No templates match your search.
//           </div>
//         ) : (
//           <div style={styles.templateGrid}>
//             {filteredTemplates.map(template => {
//               const firstPageEls = (template.pages && template.pages.length > 0)
//                 ? (template.pages[0] || [])
//                 : (template.elements || []);
              
//               const hasPlaceholders = template.placeholders?.length > 0;
//               const isMultiPage = (template.pageCount > 1 || (template.pages?.length > 1));
              
//               return (
//                 <div key={template.id} style={styles.templateCard}>
//                   <div
//                     style={styles.cardPreview}
//                     onClick={() => setPreviewTemplate(template)}
//                   >
//                     <div style={styles.miniCanvas}>
//                       <div style={{
//                         transform: 'scale(0.22)',
//                         transformOrigin: 'top left',
//                         width: 794,
//                         position: 'absolute',
//                         top: 0,
//                         left: 0,
//                       }}>
//                         <div style={{ width: 794, background: template.background?.color || '#fff', position: 'relative', minHeight: 794 }}>
//                           {firstPageEls.slice(0, 30).map(el => {
//                             if (el.type === 'text') {
//                               return (
//                                 <div
//                                   key={el.id}
//                                   style={{
//                                     position: 'absolute',
//                                     left: el.x,
//                                     top: el.y,
//                                     width: el.width,
//                                     height: el.height,
//                                     fontFamily: el.fontFamily || 'Arial',
//                                     fontSize: el.fontSize || 12,
//                                     color: el.fontColor || '#1e293b',
//                                     backgroundColor: el.isPlaceholder ? 'rgba(56,189,248,0.1)' : 'transparent',
//                                     border: el.isPlaceholder ? '1px dashed #38bdf8' : 'none',
//                                     whiteSpace: 'pre-wrap',
//                                     overflow: 'hidden',
//                                   }}
//                                 >
//                                   {el.isPlaceholder ? fillDummyContent(el.content) : (el.content || '').slice(0, 20)}
//                                 </div>
//                               );
//                             }
//                             if (el.type === 'shape') {
//                               return (
//                                 <div
//                                   key={el.id}
//                                   style={{
//                                     position: 'absolute',
//                                     left: el.x,
//                                     top: el.y,
//                                     width: el.width,
//                                     height: el.height,
//                                     backgroundColor: el.fillColor || '#3b82f6',
//                                     borderRadius: el.borderRadius || 0,
//                                   }}
//                                 />
//                               );
//                             }
//                             return null;
//                           })}
//                         </div>
//                       </div>
//                     </div>
//                     <div style={styles.previewOverlay}>
//                       <div style={styles.previewBadges}>
//                         {isMultiPage && (
//                           <span style={styles.pageBadge}>📄 {template.pages?.length || template.pageCount} pages</span>
//                         )}
//                         {hasPlaceholders && (
//                           <span style={styles.placeholderBadge}>📌 {template.placeholders.length} fields</span>
//                         )}
//                       </div>
//                     </div>
//                   </div>
                  
//                   <div style={styles.cardInfo}>
//                     <h3 style={styles.templateName}>{template.name}</h3>
//                     <p style={styles.templateDate}>{new Date(template.createdAt).toLocaleDateString()}</p>
//                     {hasPlaceholders && (
//                       <div style={styles.placeholderTags}>
//                         {template.placeholders.slice(0, 3).map((p, i) => (
//                           <span key={i} style={styles.placeholderTagMini}>{p}</span>
//                         ))}
//                         {template.placeholders.length > 3 && (
//                           <span style={styles.moreTag}>+{template.placeholders.length - 3}</span>
//                         )}
//                       </div>
//                     )}
//                   </div>
                  
//                   <div style={styles.cardActions}>
//                     <button style={styles.previewActionBtn} onClick={() => setPreviewTemplate(template)}>👁 Preview</button>
//                     {hasPlaceholders && (
//                       <button style={styles.useActionBtn} onClick={() => handleUseTemplate(template)}>🚀 Use</button>
//                     )}
//                     <button style={styles.editActionBtn} onClick={e => handleEditTemplate(template, e)}>✏️ Edit</button>
//                     <button style={styles.dupActionBtn} onClick={e => handleDuplicateTemplate(template, e)}>⧉</button>
//                     <button style={styles.deleteActionBtn} onClick={e => handleDeleteTemplate(template.id, e)}>🗑</button>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// // Styles
// const styles = {
//   root: {
//     minHeight: '100vh',
//     background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
//   },
//   container: {
//     maxWidth: 1300,
//     margin: '0 auto',
//     padding: '32px 24px',
//   },
//   header: {
//     display: 'flex',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 32,
//     flexWrap: 'wrap',
//     gap: 16,
//   },
//   logo: {
//     fontSize: 36,
//     cursor: 'pointer',
//     color: '#38bdf8',
//   },
//   title: {
//     fontSize: 28,
//     color: '#f1f5f9',
//     margin: 0,
//   },
//   subtitle: {
//     color: '#64748b',
//     fontSize: 13,
//     marginTop: 4,
//   },
//   headerActions: {
//     display: 'flex',
//     gap: 12,
//   },
//   uploadBtn: {
//     padding: '10px 20px',
//     background: '#8b5cf6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 600,
//   },
//   newBtn: {
//     padding: '10px 20px',
//     background: '#3b82f6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 600,
//   },
//   searchSection: {
//     display: 'flex',
//     gap: 16,
//     marginBottom: 32,
//     flexWrap: 'wrap',
//     alignItems: 'center',
//   },
//   searchInput: {
//     flex: 1,
//     maxWidth: 320,
//     padding: '10px 16px',
//     background: 'rgba(255,255,255,0.06)',
//     border: '1px solid rgba(255,255,255,0.1)',
//     borderRadius: 12,
//     color: '#f1f5f9',
//     fontSize: 13,
//     outline: 'none',
//   },
//   filterButtons: {
//     display: 'flex',
//     gap: 8,
//   },
//   filterBtn: {
//     padding: '8px 16px',
//     borderRadius: 20,
//     border: '1px solid transparent',
//     cursor: 'pointer',
//     fontSize: 12,
//     transition: 'all 0.2s',
//   },
//   emptyState: {
//     textAlign: 'center',
//     padding: '80px 40px',
//     background: 'rgba(255,255,255,0.03)',
//     borderRadius: 24,
//   },
//   emptyIcon: {
//     fontSize: 64,
//     marginBottom: 16,
//   },
//   emptyTitle: {
//     color: '#f1f5f9',
//     fontSize: 20,
//     marginBottom: 8,
//   },
//   emptyText: {
//     color: '#94a3b8',
//     marginBottom: 24,
//   },
//   emptyActions: {
//     display: 'flex',
//     gap: 12,
//     justifyContent: 'center',
//   },
//   emptyUploadBtn: {
//     padding: '10px 24px',
//     background: '#8b5cf6',
//     color: '#fff',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontWeight: 600,
//   },
//   emptyCreateBtn: {
//     padding: '10px 24px',
//     background: '#3b82f6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontWeight: 600,
//   },
//   noResults: {
//     textAlign: 'center',
//     padding: 60,
//     color: '#64748b',
//   },
//   templateGrid: {
//     display: 'grid',
//     gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
//     gap: 24,
//   },
//   templateCard: {
//     background: 'rgba(255,255,255,0.05)',
//     borderRadius: 16,
//     border: '1px solid rgba(255,255,255,0.08)',
//     overflow: 'hidden',
//     transition: 'transform 0.2s, box-shadow 0.2s',
//     cursor: 'pointer',
//     ':hover': {
//       transform: 'translateY(-4px)',
//       boxShadow: '0 12px 32px rgba(0,0,0,0.3)',
//     },
//   },
//   cardPreview: {
//     height: 200,
//     overflow: 'hidden',
//     position: 'relative',
//     background: '#fff',
//     cursor: 'pointer',
//   },
//   miniCanvas: {
//     position: 'relative',
//     width: '100%',
//     height: '100%',
//     overflow: 'hidden',
//   },
//   previewOverlay: {
//     position: 'absolute',
//     inset: 0,
//     background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)',
//     display: 'flex',
//     alignItems: 'flex-end',
//     padding: 12,
//   },
//   previewBadges: {
//     display: 'flex',
//     gap: 6,
//     flexWrap: 'wrap',
//   },
//   pageBadge: {
//     background: 'rgba(139,92,246,0.9)',
//     color: '#fff',
//     fontSize: 10,
//     padding: '3px 10px',
//     borderRadius: 12,
//     fontWeight: 600,
//   },
//   placeholderBadge: {
//     background: 'rgba(56,189,248,0.9)',
//     color: '#fff',
//     fontSize: 10,
//     padding: '3px 10px',
//     borderRadius: 12,
//     fontWeight: 600,
//   },
//   cardInfo: {
//     padding: '14px 16px',
//   },
//   templateName: {
//     fontSize: 15,
//     color: '#f1f5f9',
//     margin: '0 0 4px',
//     fontWeight: 600,
//   },
//   templateDate: {
//     fontSize: 11,
//     color: '#64748b',
//     margin: 0,
//   },
//   placeholderTags: {
//     display: 'flex',
//     flexWrap: 'wrap',
//     gap: 4,
//     marginTop: 8,
//   },
//   placeholderTagMini: {
//     fontSize: 9,
//     background: 'rgba(56,189,248,0.15)',
//     color: '#7dd3fc',
//     padding: '2px 8px',
//     borderRadius: 12,
//     fontFamily: 'monospace',
//   },
//   moreTag: {
//     fontSize: 9,
//     color: '#64748b',
//     padding: '2px 6px',
//   },
//   cardActions: {
//     display: 'flex',
//     gap: 6,
//     padding: '10px 12px 14px',
//     borderTop: '1px solid rgba(255,255,255,0.05)',
//   },
//   previewActionBtn: {
//     flex: 2,
//     padding: '7px',
//     background: 'rgba(99,102,241,0.2)',
//     color: '#a5b4fc',
//     border: '1px solid rgba(99,102,241,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 11,
//     fontWeight: 600,
//   },
//   useActionBtn: {
//     flex: 2,
//     padding: '7px',
//     background: 'rgba(16,185,129,0.2)',
//     color: '#6ee7b7',
//     border: '1px solid rgba(16,185,129,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 11,
//     fontWeight: 600,
//   },
//   editActionBtn: {
//     flex: 1,
//     padding: '7px',
//     background: 'rgba(59,130,246,0.2)',
//     color: '#60a5fa',
//     border: '1px solid rgba(59,130,246,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 11,
//   },
//   dupActionBtn: {
//     flex: 1,
//     padding: '7px',
//     background: 'rgba(245,158,11,0.15)',
//     color: '#fbbf24',
//     border: '1px solid rgba(245,158,11,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 11,
//   },
//   deleteActionBtn: {
//     flex: 1,
//     padding: '7px',
//     background: 'rgba(239,68,68,0.15)',
//     color: '#f87171',
//     border: '1px solid rgba(239,68,68,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 11,
//   },
// };

// const previewStyles = {
//   overlay: {
//     position: 'fixed',
//     inset: 0,
//     background: 'rgba(0,0,0,0.88)',
//     zIndex: 99999,
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     padding: 20,
//   },
//   modal: {
//     background: '#0f172a',
//     borderRadius: 20,
//     border: '1px solid #1e3a5f',
//     width: '92vw',
//     maxWidth: 950,
//     maxHeight: '94vh',
//     display: 'flex',
//     flexDirection: 'column',
//     overflow: 'hidden',
//     boxShadow: '0 40px 120px rgba(0,0,0,0.8)',
//   },
//   modalHeader: {
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: '16px 24px',
//     borderBottom: '1px solid #1e293b',
//     flexWrap: 'wrap',
//     gap: 12,
//   },
//   modalTitle: {
//     color: '#f1f5f9',
//     fontWeight: 700,
//     fontSize: 16,
//   },
//   modalSubtitle: {
//     color: '#64748b',
//     fontSize: 11,
//     marginTop: 2,
//   },
//   modalActions: {
//     display: 'flex',
//     gap: 10,
//     alignItems: 'center',
//   },
//   pageButtons: {
//     display: 'flex',
//     gap: 4,
//   },
//   pageBtn: {
//     padding: '4px 10px',
//     borderRadius: 6,
//     border: 'none',
//     cursor: 'pointer',
//     fontSize: 12,
//     color: '#fff',
//   },
//   useBtn: {
//     padding: '8px 18px',
//     background: '#10b981',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontWeight: 700,
//     fontSize: 13,
//   },
//   closeBtn: {
//     padding: '8px 14px',
//     background: '#334155',
//     color: '#f1f5f9',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 12,
//   },
//   previewContent: {
//     flex: 1,
//     overflowY: 'auto',
//     background: '#e2e8f0',
//     padding: '40px 24px',
//     display: 'flex',
//     justifyContent: 'center',
//   },
// };

// const fillerStyles = {
//   overlay: {
//     position: 'fixed',
//     inset: 0,
//     background: 'rgba(0,0,0,0.85)',
//     zIndex: 99998,
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     padding: 20,
//   },
//   modal: {
//     background: '#1e293b',
//     borderRadius: 20,
//     border: '1px solid #334155',
//     width: '90vw',
//     maxWidth: 1100,
//     maxHeight: '94vh',
//     display: 'flex',
//     flexDirection: 'column',
//     overflow: 'hidden',
//     boxShadow: '0 40px 80px rgba(0,0,0,0.6)',
//   },
//   modalHeader: {
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: '20px 24px',
//     borderBottom: '1px solid #334155',
//     flexShrink: 0,
//   },
//   modalTitle: {
//     color: '#f1f5f9',
//     fontSize: 18,
//     fontWeight: 700,
//   },
//   modalSubtitle: {
//     color: '#94a3b8',
//     fontSize: 13,
//     marginTop: 4,
//   },
//   modalBody: {
//     flex: 1,
//     overflowY: 'auto',
//     padding: 24,
//   },
//   modalFooter: {
//     display: 'flex',
//     gap: 12,
//     justifyContent: 'flex-end',
//     padding: '16px 24px',
//     borderTop: '1px solid #334155',
//     flexShrink: 0,
//   },
//   iconBtn: {
//     background: 'none',
//     border: 'none',
//     color: '#94a3b8',
//     fontSize: 20,
//     cursor: 'pointer',
//     padding: 4,
//   },
//   placeholdersBox: {
//     background: 'rgba(56,189,248,0.08)',
//     border: '1px solid rgba(56,189,248,0.2)',
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 24,
//   },
//   placeholdersTitle: {
//     fontSize: 12,
//     fontWeight: 600,
//     color: '#38bdf8',
//     marginBottom: 10,
//   },
//   placeholdersList: {
//     display: 'flex',
//     flexWrap: 'wrap',
//     gap: 8,
//   },
//   placeholderTag: {
//     fontSize: 11,
//     background: 'rgba(56,189,248,0.15)',
//     color: '#7dd3fc',
//     padding: '4px 12px',
//     borderRadius: 16,
//     fontFamily: 'monospace',
//   },
//   uploadArea: {
//     display: 'block',
//     padding: '32px',
//     background: 'rgba(59,130,246,0.08)',
//     border: '2px dashed rgba(59,130,246,0.3)',
//     borderRadius: 16,
//     textAlign: 'center',
//     cursor: 'pointer',
//     marginBottom: 20,
//     transition: 'all 0.2s',
//   },
//   errorBox: {
//     padding: 12,
//     background: 'rgba(239,68,68,0.1)',
//     border: '1px solid rgba(239,68,68,0.3)',
//     borderRadius: 8,
//     color: '#fca5a5',
//     fontSize: 13,
//   },
//   cancelBtn: {
//     padding: '10px 20px',
//     background: 'transparent',
//     border: '1px solid #334155',
//     borderRadius: 10,
//     color: '#64748b',
//     cursor: 'pointer',
//     fontSize: 13,
//   },
//   primaryBtn: {
//     padding: '10px 24px',
//     background: '#3b82f6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 600,
//   },
//   secondaryBtn: {
//     padding: '10px 20px',
//     background: '#8b5cf6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 13,
//     fontWeight: 600,
//   },
//   printBtn: {
//     padding: '10px 20px',
//     background: '#f59e0b',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 13,
//     fontWeight: 600,
//   },
//   pdfBtn: {
//     padding: '10px 24px',
//     background: '#10b981',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 700,
//   },
//   processingContainer: {
//     textAlign: 'center',
//     padding: '40px 20px',
//   },
//   processingSteps: {
//     margin: '24px 0',
//     textAlign: 'left',
//     display: 'inline-block',
//   },
//   step: {
//     color: '#94a3b8',
//     fontSize: 14,
//     marginBottom: 12,
//     paddingLeft: 8,
//   },
//   progressBar: {
//     height: 4,
//     background: '#334155',
//     borderRadius: 4,
//     overflow: 'hidden',
//     marginTop: 24,
//   },
//   progressFill: {
//     height: '100%',
//     background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
//     animation: 'progress 2s linear infinite',
//     borderRadius: 4,
//   },
//   previewScrollArea: {
//     flex: 1,
//     overflowY: 'auto',
//     background: '#e2e8f0',
//     padding: '24px',
//     display: 'flex',
//     flexDirection: 'column',
//     alignItems: 'center',
//   },
//   extractedDataBox: {
//     background: 'rgba(16,185,129,0.08)',
//     border: '1px solid rgba(16,185,129,0.2)',
//     borderRadius: 12,
//     padding: 16,
//     margin: '0 24px 16px 24px',
//     maxHeight: 150,
//     overflowY: 'auto',
//   },
//   extractedDataTitle: {
//     fontSize: 12,
//     fontWeight: 600,
//     color: '#10b981',
//     marginBottom: 10,
//   },
//   extractedDataList: {
//     display: 'flex',
//     flexWrap: 'wrap',
//     gap: 12,
//   },
//   dataItem: {
//     display: 'flex',
//     alignItems: 'center',
//     gap: 8,
//     fontSize: 11,
//   },
//   dataKey: {
//     background: 'rgba(56,189,248,0.15)',
//     color: '#38bdf8',
//     padding: '2px 8px',
//     borderRadius: 12,
//     fontFamily: 'monospace',
//   },
//   dataValue: {
//     color: '#94a3b8',
//   },
// };









// // pages/TemplateGallery.jsx
// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import html2canvas from 'html2canvas';
// import jsPDF from 'jspdf';
// import toast, { Toaster } from 'react-hot-toast';

// const API_URL = 'http://localhost:8000';

// // ─── Helper Functions ─────────────────────────────────────────────────────────
// function fillDummyContent(content, data) {
//   if (!content) return '';
//   let result = content;
//   const mappings = {
//     '{{name}}': data?.name || 'Alexandra Johnson',
//     '{{title}}': data?.title || 'Senior Full-Stack Engineer',
//     '{{contact}}': data?.contact || 'alex.johnson@email.com | +1 (555) 234-5678 | San Francisco, CA',
//     '{{professional_summary}}': data?.professional_summary || 'Results-driven software engineer with 7+ years of experience building scalable web applications.',
//     '{{skills}}': data?.skills || 'JavaScript, TypeScript, React, Node.js, Python, FastAPI, PostgreSQL, Docker, AWS',
//     '{{experience}}': data?.experience || 'Senior Software Engineer — Stripe (2021–Present)\n• Led migration of payment processing service\n• Reduced API latency by 40%',
//     '{{education}}': data?.education || 'B.S. Computer Science — Stanford University (2014–2018)\nGPA: 3.9/4.0',
//     '{{projects}}': data?.projects || 'OpenReview Platform — Open-source code review tool with 3k+ GitHub stars',
//     '{{certifications}}': data?.certifications || 'AWS Solutions Architect Professional (2023)',
//     '{{languages}}': data?.languages || 'English (Native) | Spanish (Professional)',
//   };
//   for (const [key, value] of Object.entries(mappings)) {
//     result = result.replace(new RegExp(key, 'g'), value);
//   }
//   return result;
// }

// // ─── Template Preview Modal ───────────────────────────────────────────────────
// function TemplatePreviewModal({ template, onClose, onUseTemplate }) {
//   const [activeP, setActiveP] = useState(0);
//   if (!template) return null;

//   const pages = template.pages && template.pages.length > 0
//     ? template.pages
//     : [template.elements || []];

//   const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;
//   const scale = Math.min(550 / canvasSize.width, 650 / canvasSize.height);

//   return (
//     <div style={previewStyles.overlay} onClick={onClose}>
//       <div style={previewStyles.modal} onClick={e => e.stopPropagation()}>
//         <div style={previewStyles.modalHeader}>
//           <div>
//             <div style={previewStyles.modalTitle}>👁 {template.name}</div>
//             <div style={previewStyles.modalSubtitle}>
//               {pages.length} page{pages.length > 1 ? 's' : ''} · {template.placeholders?.length || 0} placeholders
//             </div>
//           </div>
//           <div style={previewStyles.modalActions}>
//             {pages.length > 1 && (
//               <div style={previewStyles.pageButtons}>
//                 {pages.map((_, i) => (
//                   <button key={i} onClick={() => setActiveP(i)} style={{
//                     ...previewStyles.pageBtn,
//                     background: activeP === i ? '#3b82f6' : '#334155'
//                   }}>P{i + 1}</button>
//                 ))}
//               </div>
//             )}
//             <button onClick={onUseTemplate} style={previewStyles.useBtn}>🚀 Use Template</button>
//             <button onClick={onClose} style={previewStyles.closeBtn}>✕ Close</button>
//           </div>
//         </div>
//         <div style={previewStyles.previewContent}>
//           <div style={{
//             width: canvasSize.width * scale,
//             minHeight: canvasSize.height * scale,
//             background: background.image ? `url(${background.image}) center/cover` : (background.color || '#fff'),
//             position: 'relative',
//             boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
//           }}>
//             {(pages[activeP] || [])
//               .filter(el => el.visible !== false)
//               .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//               .map(el => {
//                 const base = {
//                   position: 'absolute',
//                   left: el.x * scale,
//                   top: el.y * scale,
//                   width: el.width * scale,
//                   height: el.height * scale,
//                   transform: `rotate(${el.rotation || 0}deg)`,
//                   opacity: el.opacity ?? 1,
//                   zIndex: el.zIndex || 0,
//                   boxSizing: 'border-box',
//                 };
//                 if (el.type === 'text') {
//                   const filled = el.isPlaceholder ? fillDummyContent(el.content) : el.content;
//                   return (
//                     <div key={el.id} style={{
//                       ...base,
//                       fontFamily: el.fontFamily || 'Arial',
//                       fontSize: (el.fontSize || 12) * scale,
//                       fontWeight: el.fontWeight || '400',
//                       color: el.fontColor || '#1e293b',
//                       textAlign: el.textAlign || 'left',
//                       lineHeight: el.lineHeight || 1.5,
//                       whiteSpace: 'pre-wrap',
//                       wordBreak: 'break-word',
//                       overflow: 'hidden',
//                     }}>
//                       {filled}
//                     </div>
//                   );
//                 }
//                 if (el.type === 'shape') {
//                   const isTransparentFill = el.fillColor === 'transparent' || !el.fillColor;
//                   const hasStroke = el.strokeColor && el.strokeWidth > 0;
//                   if (isTransparentFill && hasStroke) {
//                     return <div key={el.id} style={{ ...base, backgroundColor: 'transparent', border: `${el.strokeWidth}px solid ${el.strokeColor}`, borderRadius: el.borderRadius || 0 }} />;
//                   }
//                   return <div key={el.id} style={{ ...base, backgroundColor: el.fillColor || '#3b82f6', borderRadius: el.borderRadius || 0 }} />;
//                 }
//                 if (el.type === 'line') return <div key={el.id} style={{ ...base, backgroundColor: el.strokeColor || '#cbd5e1' }} />;
//                 if (el.type === 'image' && el.imageSrc) return (
//                   <div key={el.id} style={{ ...base, overflow: 'hidden', borderRadius: el.borderRadius || 0 }}>
//                     <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                   </div>
//                 );
//                 return null;
//               })}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Resume Filler Modal (Upload Resume → Extract Data → Fill Template → Download PDF) ───
// function ResumeFillerModal({ template, onClose, onComplete }) {
//   const [step, setStep] = useState('upload'); // upload, extracting, preview
//   const [resumeFile, setResumeFile] = useState(null);
//   const [filledTemplate, setFilledTemplate] = useState(null);
//   const [extractedData, setExtractedData] = useState(null);
//   const [error, setError] = useState(null);
//   const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
//   const [activePreviewPage, setActivePreviewPage] = useState(0);
//   const previewRef = useRef(null);

//   const handleExtractAndFill = async () => {
//     if (!resumeFile) {
//       toast.error('Please select a resume file');
//       return;
//     }
    
//     setStep('extracting');
//     setError(null);
    
//     try {
//       // Step 1: Extract resume data using OpenAI
//       const formData = new FormData();
//       formData.append('resume', resumeFile);
      
//       toast.loading('Extracting resume data with AI...', { id: 'extract' });
      
//       const extractRes = await fetch(`${API_URL}/api/extract-resume-data`, {
//         method: 'POST',
//         body: formData,
//       });
      
//       if (!extractRes.ok) throw new Error('Failed to extract resume data');
//       const result = await extractRes.json();
//       const extracted = result.data;
      
//       setExtractedData(extracted);
//       console.log('[ResumeFiller] Extracted data:', extracted);
//       toast.success('Resume data extracted!', { id: 'extract' });
      
//       // Step 2: Fill template placeholders with extracted data
//       toast.loading('Filling template with your data...', { id: 'fill' });
      
//       const pages = template.pages && template.pages.length > 0
//         ? template.pages
//         : [template.elements || []];
//       const allElements = pages.flat();
      
//       const fillRes = await fetch(`${API_URL}/api/fill-template`, {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify({
//           elements: allElements,
//           resumeData: extracted,
//         }),
//       });
      
//       if (!fillRes.ok) throw new Error('Failed to fill template');
//       const { elements: filledElements } = await fillRes.json();
      
//       // Step 3: Reconstruct pages with filled content
//       const filledMap = {};
//       filledElements.forEach(el => { filledMap[el.id] = el; });
      
//       const filledPages = pages.map(page =>
//         page.map(el => filledMap[el.id] || el)
//       );
      
//       setFilledTemplate({
//         ...template,
//         pages: filledPages,
//         elements: filledElements,
//       });
      
//       toast.success('Template filled successfully!', { id: 'fill' });
//       setStep('preview');
      
//     } catch (err) {
//       console.error('[ResumeFiller] Error:', err);
//       setError(err.message);
//       setStep('upload');
//       toast.error('Failed to process resume: ' + err.message);
//     }
//   };

//   const downloadAsPDF = async () => {
//     if (!filledTemplate || !previewRef.current) return;
    
//     setIsGeneratingPDF(true);
//     toast.loading('Generating PDF...', { id: 'pdf-gen' });
    
//     try {
//       const pages = filledTemplate.pages;
//       const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate;
      
//       const pdf = new jsPDF({
//         unit: 'px',
//         format: 'a4',
//         orientation: 'portrait'
//       });
      
//       let isFirstPage = true;
      
//       for (let i = 0; i < pages.length; i++) {
//         const pageElement = previewRef.current.querySelector(`[data-page="${i}"]`);
//         if (!pageElement) continue;
        
//         const canvas = await html2canvas(pageElement, {
//           scale: 3,
//           useCORS: true,
//           logging: false,
//           backgroundColor: '#ffffff',
//         });
        
//         const imgData = canvas.toDataURL('image/png');
//         const imgWidth = pdf.internal.pageSize.getWidth();
//         const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
//         if (!isFirstPage) pdf.addPage();
//         pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight, undefined, 'FAST');
//         isFirstPage = false;
//       }
      
//       const fileName = `${filledTemplate.name.replace(/[^a-z0-9]/gi, '_')}_resume.pdf`;
//       pdf.save(fileName);
//       toast.success('PDF downloaded successfully!', { id: 'pdf-gen' });
      
//       if (onComplete) onComplete(filledTemplate);
      
//     } catch (error) {
//       console.error('PDF generation error:', error);
//       toast.error('Failed to generate PDF', { id: 'pdf-gen' });
//     } finally {
//       setIsGeneratingPDF(false);
//     }
//   };

//   const downloadAsHTML = () => {
//     if (!filledTemplate) return;
    
//     const pages = filledTemplate.pages;
//     const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate;
    
//     let htmlContent = `<!DOCTYPE html>
//     <html>
//     <head>
//       <meta charset="UTF-8">
//       <title>${filledTemplate.name} - Resume</title>
//       <style>
//         * { margin: 0; padding: 0; box-sizing: border-box; }
//         body { background: #e2e8f0; padding: 40px 20px; font-family: Arial, sans-serif; }
//         .page {
//           width: ${canvasSize.width}px;
//           min-height: ${canvasSize.height}px;
//           background: ${background.image ? `url(${background.image}) center/cover` : (background.color || '#fff')};
//           position: relative;
//           margin: 0 auto 20px auto;
//           box-shadow: 0 10px 40px rgba(0,0,0,0.2);
//           page-break-after: always;
//         }
//         @media print {
//           body { background: white; padding: 0; }
//           .page { box-shadow: none; margin: 0; page-break-after: always; }
//         }
//       </style>
//     </head>
//     <body>`;
    
//     pages.forEach((pageElements, idx) => {
//       htmlContent += `<div class="page">`;
//       pageElements.forEach(el => {
//         if (el.visible === false) return;
        
//         let style = `
//           position: absolute;
//           left: ${el.x}px;
//           top: ${el.y}px;
//           width: ${el.width}px;
//           height: ${el.height}px;
//           transform: rotate(${el.rotation || 0}deg);
//           opacity: ${el.opacity ?? 1};
//           z-index: ${el.zIndex || 0};
//           box-sizing: border-box;
//         `;
        
//         if (el.type === 'text') {
//           style += `
//             font-family: ${el.fontFamily || 'Arial'};
//             font-size: ${el.fontSize || 12}px;
//             font-weight: ${el.fontWeight || '400'};
//             color: ${el.fontColor || '#1e293b'};
//             text-align: ${el.textAlign || 'left'};
//             line-height: ${el.lineHeight || 1.5};
//             white-space: pre-wrap;
//             word-break: break-word;
//             padding: ${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px;
//           `;
//           htmlContent += `<div style="${style}">${(el.content || '').replace(/\n/g, '<br/>')}</div>`;
//         } else if (el.type === 'shape') {
//           const isTransparentFill = el.fillColor === 'transparent' || !el.fillColor;
//           const hasStroke = el.strokeColor && el.strokeWidth > 0;
//           if (isTransparentFill && hasStroke) {
//             style += `background-color: transparent; border: ${el.strokeWidth}px solid ${el.strokeColor}; border-radius: ${el.borderRadius || 0}px;`;
//           } else {
//             style += `background-color: ${el.fillColor || '#3b82f6'}; border-radius: ${el.borderRadius || 0}px;`;
//           }
//           htmlContent += `<div style="${style}"></div>`;
//         } else if (el.type === 'line') {
//           style += `background-color: ${el.strokeColor || '#cbd5e1'};`;
//           htmlContent += `<div style="${style}"></div>`;
//         } else if (el.type === 'image' && el.imageSrc) {
//           htmlContent += `<div style="${style} overflow: hidden; border-radius: ${el.borderRadius || 0}px;">
//             <img src="${el.imageSrc}" style="width: 100%; height: 100%; object-fit: cover;" />
//           </div>`;
//         }
//       });
//       htmlContent += `</div>`;
//     });
    
//     htmlContent += `</body></html>`;
    
//     const blob = new Blob([htmlContent], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${filledTemplate.name.replace(/[^a-z0-9]/gi, '_')}_resume.html`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success('HTML downloaded!');
//   };

//   const handlePrint = () => {
//     window.print();
//   };

//   const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate || template;
//   const pages = filledTemplate?.pages || [];
//   const placeholders = template?.placeholders || [];

//   // Preview page thumbnails
//   const PreviewThumbnails = () => {
//     if (pages.length <= 1) return null;
//     return (
//       <div style={fillerStyles.thumbnailBar}>
//         {pages.map((_, idx) => (
//           <button
//             key={idx}
//             onClick={() => setActivePreviewPage(idx)}
//             style={{
//               ...fillerStyles.thumbnailBtn,
//               background: activePreviewPage === idx ? '#3b82f6' : '#334155',
//             }}
//           >
//             Page {idx + 1}
//           </button>
//         ))}
//       </div>
//     );
//   };

//   return (
//     <div style={fillerStyles.overlay} onClick={() => step === 'upload' && onClose()}>
//       <div style={fillerStyles.modal} onClick={e => e.stopPropagation()}>
        
//         {/* UPLOAD STEP */}
//         {step === 'upload' && (
//           <>
//             <div style={fillerStyles.modalHeader}>
//               <div>
//                 <div style={fillerStyles.modalTitle}>📄 Upload Your Resume</div>
//                 <div style={fillerStyles.modalSubtitle}>
//                   Fill <strong>{template.name}</strong> with your actual resume data using AI
//                 </div>
//               </div>
//               <button onClick={onClose} style={fillerStyles.iconBtn}>✕</button>
//             </div>
            
//             <div style={fillerStyles.modalBody}>
//               {placeholders.length > 0 && (
//                 <div style={fillerStyles.placeholdersBox}>
//                   <div style={fillerStyles.placeholdersTitle}>📌 Template Placeholders to Fill:</div>
//                   <div style={fillerStyles.placeholdersList}>
//                     {placeholders.map((p, i) => (
//                       <span key={i} style={fillerStyles.placeholderTag}>{p}</span>
//                     ))}
//                   </div>
//                 </div>
//               )}
              
//               <label style={fillerStyles.uploadArea}>
//                 {resumeFile ? (
//                   <>
//                     <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
//                     <div style={{ color: '#60a5fa', fontWeight: 600 }}>{resumeFile.name}</div>
//                     <div style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>Click to change</div>
//                   </>
//                 ) : (
//                   <>
//                     <div style={{ fontSize: 48, marginBottom: 12 }}>📁</div>
//                     <div style={{ color: '#60a5fa', fontWeight: 600, marginBottom: 4 }}>Choose Resume (PDF)</div>
//                     <div style={{ color: '#64748b', fontSize: 12 }}>AI will extract your data using GPT-4o-mini</div>
//                   </>
//                 )}
//                 <input type="file" accept=".pdf" hidden onChange={e => setResumeFile(e.target.files[0])} />
//               </label>
              
//               {error && (
//                 <div style={fillerStyles.errorBox}>
//                   ⚠️ {error}
//                 </div>
//               )}
              
//               <div style={fillerStyles.infoBox}>
//                 <div style={fillerStyles.infoIcon}>🤖</div>
//                 <div style={fillerStyles.infoText}>
//                   <strong>AI-Powered Extraction</strong><br />
//                   Our AI will intelligently extract your name, contact info, work experience, skills, education, and more from your resume PDF.
//                 </div>
//               </div>
//             </div>
            
//             <div style={fillerStyles.modalFooter}>
//               <button onClick={onClose} style={fillerStyles.cancelBtn}>Cancel</button>
//               <button 
//                 onClick={handleExtractAndFill} 
//                 disabled={!resumeFile}
//                 style={{
//                   ...fillerStyles.primaryBtn,
//                   opacity: resumeFile ? 1 : 0.5,
//                   cursor: resumeFile ? 'pointer' : 'default'
//                 }}
//               >
//                 🤖 Extract Data & Fill Template
//               </button>
//             </div>
//           </>
//         )}
        
//         {/* EXTRACTING STEP */}
//         {step === 'extracting' && (
//           <>
//             <div style={fillerStyles.modalHeader}>
//               <div>
//                 <div style={fillerStyles.modalTitle}>⚙️ Processing Your Resume</div>
//                 <div style={fillerStyles.modalSubtitle}>Using AI to extract and match your data</div>
//               </div>
//             </div>
            
//             <div style={fillerStyles.modalBody}>
//               <div style={fillerStyles.processingContainer}>
//                 <div style={{ fontSize: 64, marginBottom: 24 }}>🤖</div>
//                 <h3 style={{ color: '#f1f5f9', marginBottom: 12 }}>AI is analyzing your resume...</h3>
//                 <div style={fillerStyles.processingSteps}>
//                   <div style={fillerStyles.step}>🔍 Extracting personal information</div>
//                   <div style={fillerStyles.step}>📝 Parsing work experience & education</div>
//                   <div style={fillerStyles.step}>🎯 Matching content to template placeholders</div>
//                   <div style={fillerStyles.step}>✨ Generating your filled resume</div>
//                 </div>
//                 <div style={fillerStyles.progressBar}>
//                   <div style={fillerStyles.progressFill}></div>
//                 </div>
//               </div>
//             </div>
//           </>
//         )}
        
//         {/* PREVIEW STEP */}
//         {step === 'preview' && filledTemplate && (
//           <>
//             <div style={fillerStyles.modalHeader}>
//               <div>
//                 <div style={fillerStyles.modalTitle}>🎉 Your Resume is Ready!</div>
//                 <div style={fillerStyles.modalSubtitle}>
//                   Template filled with your extracted data
//                 </div>
//               </div>
//               <button onClick={onClose} style={fillerStyles.iconBtn}>✕</button>
//             </div>
            
//             {/* Preview Thumbnails */}
//             <PreviewThumbnails />
            
//             <div style={fillerStyles.previewScrollArea} ref={previewRef}>
//               {pages.map((pageElements, pageIndex) => (
//                 <div
//                   key={pageIndex}
//                   data-page={pageIndex}
//                   style={{
//                     ...fillerStyles.previewPage,
//                     display: activePreviewPage === pageIndex ? 'block' : 'none',
//                     width: canvasSize.width,
//                     minHeight: canvasSize.height,
//                     background: background.image ? `url(${background.image}) center/cover` : (background.color || '#fff'),
//                     position: 'relative',
//                   }}
//                 >
//                   {pageElements
//                     .filter(el => el.visible !== false)
//                     .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                     .map(el => {
//                       const baseStyle = {
//                         position: 'absolute',
//                         left: el.x,
//                         top: el.y,
//                         width: el.width,
//                         height: el.height,
//                         transform: `rotate(${el.rotation || 0}deg)`,
//                         opacity: el.opacity ?? 1,
//                         zIndex: el.zIndex || 0,
//                         boxSizing: 'border-box',
//                       };
                      
//                       if (el.type === 'text') {
//                         return (
//                           <div
//                             key={el.id}
//                             style={{
//                               ...baseStyle,
//                               fontFamily: el.fontFamily || 'Arial',
//                               fontSize: el.fontSize || 12,
//                               fontWeight: el.fontWeight || '400',
//                               color: el.fontColor || '#1e293b',
//                               textAlign: el.textAlign || 'left',
//                               lineHeight: el.lineHeight || 1.5,
//                               letterSpacing: el.letterSpacing || 0,
//                               backgroundColor: el.backgroundColor || 'transparent',
//                               borderRadius: el.borderRadius || 0,
//                               whiteSpace: 'pre-wrap',
//                               wordBreak: 'break-word',
//                               overflow: 'hidden',
//                               padding: `${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px`,
//                             }}
//                           >
//                             {el.content}
//                           </div>
//                         );
//                       }
                      
//                       if (el.type === 'shape') {
//                         const isTransparentFill = el.fillColor === 'transparent' || !el.fillColor;
//                         const hasStroke = el.strokeColor && el.strokeWidth > 0;
//                         if (isTransparentFill && hasStroke) {
//                           return (
//                             <div
//                               key={el.id}
//                               style={{
//                                 ...baseStyle,
//                                 backgroundColor: 'transparent',
//                                 border: `${el.strokeWidth}px ${el.borderStyle || 'solid'} ${el.strokeColor}`,
//                                 borderRadius: el.borderRadius || 0,
//                               }}
//                             />
//                           );
//                         }
//                         return (
//                           <div
//                             key={el.id}
//                             style={{
//                               ...baseStyle,
//                               backgroundColor: el.fillColor || '#3b82f6',
//                               borderRadius: el.borderRadius || 0,
//                               border: el.strokeWidth ? `${el.strokeWidth}px solid ${el.strokeColor || '#000'}` : 'none',
//                             }}
//                           />
//                         );
//                       }
                      
//                       if (el.type === 'line') {
//                         return (
//                           <div
//                             key={el.id}
//                             style={{
//                               ...baseStyle,
//                               backgroundColor: el.strokeColor || '#cbd5e1',
//                             }}
//                           />
//                         );
//                       }
                      
//                       if (el.type === 'image' && el.imageSrc) {
//                         return (
//                           <div
//                             key={el.id}
//                             style={{
//                               ...baseStyle,
//                               overflow: 'hidden',
//                               borderRadius: el.borderRadius || 0,
//                             }}
//                           >
//                             <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                           </div>
//                         );
//                       }
                      
//                       return null;
//                     })}
//                 </div>
//               ))}
//             </div>
            
//             {/* Extracted Data Summary */}
//             {extractedData && (
//               <div style={fillerStyles.extractedDataBox}>
//                 <div style={fillerStyles.extractedDataTitle}>✅ Data Extracted from Your Resume:</div>
//                 <div style={fillerStyles.extractedDataList}>
//                   {Object.entries(extractedData)
//                     .filter(([, v]) => v && String(v).trim())
//                     .map(([k, v]) => (
//                       <div key={k} style={fillerStyles.dataItem}>
//                         <span style={fillerStyles.dataKey}>{k}</span>
//                         <span style={fillerStyles.dataValue}>{String(v).slice(0, 60)}...</span>
//                       </div>
//                     ))}
//                 </div>
//               </div>
//             )}
            
//             <div style={fillerStyles.modalFooter}>
//               <button onClick={onClose} style={fillerStyles.cancelBtn}>Close</button>
//               <button onClick={downloadAsHTML} style={fillerStyles.secondaryBtn}>📄 Download HTML</button>
//               <button onClick={handlePrint} style={fillerStyles.printBtn}>🖨️ Print</button>
//               <button 
//                 onClick={downloadAsPDF} 
//                 disabled={isGeneratingPDF}
//                 style={{
//                   ...fillerStyles.pdfBtn,
//                   opacity: isGeneratingPDF ? 0.7 : 1,
//                 }}
//               >
//                 {isGeneratingPDF ? '⏳ Generating...' : '📑 Download PDF Resume'}
//               </button>
//             </div>
//           </>
//         )}
        
//         <style>{`
//           @media print {
//             body * {
//               visibility: hidden;
//             }
//             [data-page], [data-page] * {
//               visibility: visible;
//             }
//             [data-page] {
//               position: absolute;
//               top: 0;
//               left: 0;
//               width: 100%;
//               page-break-after: always;
//             }
//           }
//           @keyframes progress {
//             0% { width: 0%; }
//             50% { width: 70%; }
//             100% { width: 100%; }
//           }
//         `}</style>
//       </div>
//     </div>
//   );
// }

// // ─── MAIN GALLERY COMPONENT ───────────────────────────────────────────────────
// export default function TemplateGallery() {
//   const navigate = useNavigate();
//   const [templates, setTemplates] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [uploading, setUploading] = useState(false);
//   const [previewTemplate, setPreviewTemplate] = useState(null);
//   const [selectedTemplateForFill, setSelectedTemplateForFill] = useState(null);
//   const [filter, setFilter] = useState('all');

//   useEffect(() => {
//     loadTemplates();
//   }, []);

//   const loadTemplates = () => {
//     try {
//       const saved = localStorage.getItem('tb_templates');
//       if (saved) {
//         const parsed = JSON.parse(saved);
//         setTemplates(parsed);
//       }
//     } catch (e) {
//       console.error('Failed to load templates:', e);
//     }
//   };

//   const handleUploadTemplate = async (file) => {
//     if (!file) return;
//     setUploading(true);
//     const fd = new FormData();
//     fd.append('file', file);
    
//     try {
//       const res = await fetch(`${API_URL}/api/upload`, { method: 'POST', body: fd });
//       if (res.ok) {
//         const data = await res.json();
//         sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
//         navigate('/builder?mode=uploaded');
//       } else {
//         const err = await res.text();
//         toast.error('Upload failed: ' + err);
//       }
//     } catch (e) {
//       toast.error('Upload failed: ' + e.message);
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleEditTemplate = (template, e) => {
//     e.stopPropagation();
//     navigate(`/builder?templateId=${template.id}`);
//   };

//   const handleDeleteTemplate = (id, e) => {
//     e.stopPropagation();
//     if (window.confirm('Delete this template?')) {
//       const updated = templates.filter(t => t.id !== id);
//       localStorage.setItem('tb_templates', JSON.stringify(updated));
//       setTemplates(updated);
//       toast.success('Template deleted');
//     }
//   };

//   const handleDuplicateTemplate = (template, e) => {
//     e.stopPropagation();
//     const dup = {
//       ...template,
//       id: Date.now().toString(),
//       name: `${template.name} (Copy)`,
//       createdAt: new Date().toISOString(),
//     };
//     const updated = [...templates, dup];
//     localStorage.setItem('tb_templates', JSON.stringify(updated));
//     setTemplates(updated);
//     toast.success('Template duplicated');
//   };

//   const handleUseTemplate = (template) => {
//     setSelectedTemplateForFill(template);
//   };

//   const filteredTemplates = templates.filter(t => {
//     const matchSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
//     const matchFilter = filter === 'all' ? true
//       : filter === 'with-placeholders' ? (t.placeholders?.length > 0)
//       : filter === 'multi-page' ? (t.pageCount > 1 || t.pages?.length > 1)
//       : true;
//     return matchSearch && matchFilter;
//   });

//   return (
//     <div style={styles.root}>
//       <Toaster position="top-right" />
      
//       {previewTemplate && (
//         <TemplatePreviewModal
//           template={previewTemplate}
//           onClose={() => setPreviewTemplate(null)}
//           onUseTemplate={() => handleUseTemplate(previewTemplate)}
//         />
//       )}
      
//       {selectedTemplateForFill && (
//         <ResumeFillerModal
//           template={selectedTemplateForFill}
//           onClose={() => setSelectedTemplateForFill(null)}
//           onComplete={(filledTemplate) => {
//             console.log('Template filled successfully:', filledTemplate);
//           }}
//         />
//       )}
      
//       <div style={styles.container}>
//         <div style={styles.header}>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
//             <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
//             <div>
//               <h1 style={styles.title}>My Templates</h1>
//               <div style={styles.subtitle}>
//                 {templates.length} template{templates.length !== 1 ? 's' : ''} saved
//               </div>
//             </div>
//           </div>
//           <div style={styles.headerActions}>
//             <label style={styles.uploadBtn}>
//               {uploading ? '⚙️ Processing...' : '📄 Upload Template'}
//               <input type="file" accept=".pdf,.png,.jpg,.jpeg" hidden onChange={e => handleUploadTemplate(e.target.files[0])} disabled={uploading} />
//             </label>
//             <button style={styles.newBtn} onClick={() => navigate('/builder?mode=new')}>
//               ✨ Create New
//             </button>
//           </div>
//         </div>
        
//         <div style={styles.searchSection}>
//           <input
//             type="text"
//             placeholder="🔍 Search templates..."
//             value={searchTerm}
//             onChange={e => setSearchTerm(e.target.value)}
//             style={styles.searchInput}
//           />
//           <div style={styles.filterButtons}>
//             {[
//               ['all', 'All Templates'],
//               ['with-placeholders', 'Has Placeholders'],
//               ['multi-page', 'Multi-Page']
//             ].map(([value, label]) => (
//               <button
//                 key={value}
//                 onClick={() => setFilter(value)}
//                 style={{
//                   ...styles.filterBtn,
//                   background: filter === value ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.05)',
//                   borderColor: filter === value ? 'rgba(56,189,248,0.4)' : 'transparent',
//                   color: filter === value ? '#38bdf8' : '#94a3b8',
//                 }}
//               >
//                 {label}
//               </button>
//             ))}
//           </div>
//         </div>
        
//         {templates.length === 0 ? (
//           <div style={styles.emptyState}>
//             <div style={styles.emptyIcon}>📁</div>
//             <h3 style={styles.emptyTitle}>No templates yet</h3>
//             <p style={styles.emptyText}>Upload a PDF template or create one from scratch</p>
//             <div style={styles.emptyActions}>
//               <label style={styles.emptyUploadBtn}>
//                 📄 Upload PDF Template
//                 <input type="file" accept=".pdf" hidden onChange={e => handleUploadTemplate(e.target.files[0])} />
//               </label>
//               <button style={styles.emptyCreateBtn} onClick={() => navigate('/builder?mode=new')}>
//                 ✨ Create New Template
//               </button>
//             </div>
//           </div>
//         ) : filteredTemplates.length === 0 ? (
//           <div style={styles.noResults}>
//             No templates match your search.
//           </div>
//         ) : (
//           <div style={styles.templateGrid}>
//             {filteredTemplates.map(template => {
//               const firstPageEls = (template.pages && template.pages.length > 0)
//                 ? (template.pages[0] || [])
//                 : (template.elements || []);
              
//               const hasPlaceholders = template.placeholders?.length > 0;
//               const isMultiPage = (template.pageCount > 1 || (template.pages?.length > 1));
              
//               return (
//                 <div key={template.id} style={styles.templateCard}>
//                   <div
//                     style={styles.cardPreview}
//                     onClick={() => setPreviewTemplate(template)}
//                   >
//                     <div style={styles.miniCanvas}>
//                       <div style={{
//                         transform: 'scale(0.22)',
//                         transformOrigin: 'top left',
//                         width: 794,
//                         position: 'absolute',
//                         top: 0,
//                         left: 0,
//                       }}>
//                         <div style={{ width: 794, background: template.background?.color || '#fff', position: 'relative', minHeight: 794 }}>
//                           {firstPageEls.slice(0, 30).map(el => {
//                             if (el.type === 'text') {
//                               return (
//                                 <div
//                                   key={el.id}
//                                   style={{
//                                     position: 'absolute',
//                                     left: el.x,
//                                     top: el.y,
//                                     width: el.width,
//                                     height: el.height,
//                                     fontFamily: el.fontFamily || 'Arial',
//                                     fontSize: el.fontSize || 12,
//                                     color: el.fontColor || '#1e293b',
//                                     backgroundColor: el.isPlaceholder ? 'rgba(56,189,248,0.1)' : 'transparent',
//                                     border: el.isPlaceholder ? '1px dashed #38bdf8' : 'none',
//                                     whiteSpace: 'pre-wrap',
//                                     overflow: 'hidden',
//                                   }}
//                                 >
//                                   {el.isPlaceholder ? (el.displayContent || 'Placeholder') : (el.content || '').slice(0, 20)}
//                                 </div>
//                               );
//                             }
//                             if (el.type === 'shape') {
//                               return (
//                                 <div
//                                   key={el.id}
//                                   style={{
//                                     position: 'absolute',
//                                     left: el.x,
//                                     top: el.y,
//                                     width: el.width,
//                                     height: el.height,
//                                     backgroundColor: el.fillColor === 'transparent' ? '#cbd5e1' : (el.fillColor || '#3b82f6'),
//                                     borderRadius: el.borderRadius || 0,
//                                   }}
//                                 />
//                               );
//                             }
//                             return null;
//                           })}
//                         </div>
//                       </div>
//                     </div>
//                     <div style={styles.previewOverlay}>
//                       <div style={styles.previewBadges}>
//                         {isMultiPage && (
//                           <span style={styles.pageBadge}>📄 {template.pages?.length || template.pageCount} pages</span>
//                         )}
//                         {hasPlaceholders && (
//                           <span style={styles.placeholderBadge}>📌 {template.placeholders.length} fields</span>
//                         )}
//                       </div>
//                     </div>
//                   </div>
                  
//                   <div style={styles.cardInfo}>
//                     <h3 style={styles.templateName}>{template.name}</h3>
//                     <p style={styles.templateDate}>{new Date(template.createdAt).toLocaleDateString()}</p>
//                     {hasPlaceholders && (
//                       <div style={styles.placeholderTags}>
//                         {template.placeholders.slice(0, 3).map((p, i) => (
//                           <span key={i} style={styles.placeholderTagMini}>{p}</span>
//                         ))}
//                         {template.placeholders.length > 3 && (
//                           <span style={styles.moreTag}>+{template.placeholders.length - 3}</span>
//                         )}
//                       </div>
//                     )}
//                   </div>
                  
//                   <div style={styles.cardActions}>
//                     <button style={styles.previewActionBtn} onClick={() => setPreviewTemplate(template)}>👁 Preview</button>
//                     {hasPlaceholders && (
//                       <button style={styles.useActionBtn} onClick={() => handleUseTemplate(template)}>🚀 Use Template</button>
//                     )}
//                     <button style={styles.editActionBtn} onClick={e => handleEditTemplate(template, e)}>✏️ Edit</button>
//                     <button style={styles.dupActionBtn} onClick={e => handleDuplicateTemplate(template, e)}>⧉</button>
//                     <button style={styles.deleteActionBtn} onClick={e => handleDeleteTemplate(template.id, e)}>🗑</button>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// // Styles
// const styles = {
//   root: {
//     minHeight: '100vh',
//     background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
//   },
//   container: {
//     maxWidth: 1300,
//     margin: '0 auto',
//     padding: '32px 24px',
//   },
//   header: {
//     display: 'flex',
//     justifyContent: 'space-between',
//     alignItems: 'center',
//     marginBottom: 32,
//     flexWrap: 'wrap',
//     gap: 16,
//   },
//   logo: {
//     fontSize: 36,
//     cursor: 'pointer',
//     color: '#38bdf8',
//   },
//   title: {
//     fontSize: 28,
//     color: '#f1f5f9',
//     margin: 0,
//   },
//   subtitle: {
//     color: '#64748b',
//     fontSize: 13,
//     marginTop: 4,
//   },
//   headerActions: {
//     display: 'flex',
//     gap: 12,
//   },
//   uploadBtn: {
//     padding: '10px 20px',
//     background: '#8b5cf6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 600,
//   },
//   newBtn: {
//     padding: '10px 20px',
//     background: '#3b82f6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 600,
//   },
//   searchSection: {
//     display: 'flex',
//     gap: 16,
//     marginBottom: 32,
//     flexWrap: 'wrap',
//     alignItems: 'center',
//   },
//   searchInput: {
//     flex: 1,
//     maxWidth: 320,
//     padding: '10px 16px',
//     background: 'rgba(255,255,255,0.06)',
//     border: '1px solid rgba(255,255,255,0.1)',
//     borderRadius: 12,
//     color: '#f1f5f9',
//     fontSize: 13,
//     outline: 'none',
//   },
//   filterButtons: {
//     display: 'flex',
//     gap: 8,
//   },
//   filterBtn: {
//     padding: '8px 16px',
//     borderRadius: 20,
//     border: '1px solid transparent',
//     cursor: 'pointer',
//     fontSize: 12,
//     transition: 'all 0.2s',
//   },
//   emptyState: {
//     textAlign: 'center',
//     padding: '80px 40px',
//     background: 'rgba(255,255,255,0.03)',
//     borderRadius: 24,
//   },
//   emptyIcon: {
//     fontSize: 64,
//     marginBottom: 16,
//   },
//   emptyTitle: {
//     color: '#f1f5f9',
//     fontSize: 20,
//     marginBottom: 8,
//   },
//   emptyText: {
//     color: '#94a3b8',
//     marginBottom: 24,
//   },
//   emptyActions: {
//     display: 'flex',
//     gap: 12,
//     justifyContent: 'center',
//   },
//   emptyUploadBtn: {
//     padding: '10px 24px',
//     background: '#8b5cf6',
//     color: '#fff',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontWeight: 600,
//   },
//   emptyCreateBtn: {
//     padding: '10px 24px',
//     background: '#3b82f6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontWeight: 600,
//   },
//   noResults: {
//     textAlign: 'center',
//     padding: 60,
//     color: '#64748b',
//   },
//   templateGrid: {
//     display: 'grid',
//     gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
//     gap: 24,
//   },
//   templateCard: {
//     background: 'rgba(255,255,255,0.05)',
//     borderRadius: 16,
//     border: '1px solid rgba(255,255,255,0.08)',
//     overflow: 'hidden',
//     transition: 'transform 0.2s, box-shadow 0.2s',
//     cursor: 'pointer',
//     ':hover': {
//       transform: 'translateY(-4px)',
//       boxShadow: '0 12px 32px rgba(0,0,0,0.3)',
//     },
//   },
//   cardPreview: {
//     height: 200,
//     overflow: 'hidden',
//     position: 'relative',
//     background: '#fff',
//     cursor: 'pointer',
//   },
//   miniCanvas: {
//     position: 'relative',
//     width: '100%',
//     height: '100%',
//     overflow: 'hidden',
//   },
//   previewOverlay: {
//     position: 'absolute',
//     inset: 0,
//     background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)',
//     display: 'flex',
//     alignItems: 'flex-end',
//     padding: 12,
//   },
//   previewBadges: {
//     display: 'flex',
//     gap: 6,
//     flexWrap: 'wrap',
//   },
//   pageBadge: {
//     background: 'rgba(139,92,246,0.9)',
//     color: '#fff',
//     fontSize: 10,
//     padding: '3px 10px',
//     borderRadius: 12,
//     fontWeight: 600,
//   },
//   placeholderBadge: {
//     background: 'rgba(56,189,248,0.9)',
//     color: '#fff',
//     fontSize: 10,
//     padding: '3px 10px',
//     borderRadius: 12,
//     fontWeight: 600,
//   },
//   cardInfo: {
//     padding: '14px 16px',
//   },
//   templateName: {
//     fontSize: 15,
//     color: '#f1f5f9',
//     margin: '0 0 4px',
//     fontWeight: 600,
//   },
//   templateDate: {
//     fontSize: 11,
//     color: '#64748b',
//     margin: 0,
//   },
//   placeholderTags: {
//     display: 'flex',
//     flexWrap: 'wrap',
//     gap: 4,
//     marginTop: 8,
//   },
//   placeholderTagMini: {
//     fontSize: 9,
//     background: 'rgba(56,189,248,0.15)',
//     color: '#7dd3fc',
//     padding: '2px 8px',
//     borderRadius: 12,
//     fontFamily: 'monospace',
//   },
//   moreTag: {
//     fontSize: 9,
//     color: '#64748b',
//     padding: '2px 6px',
//   },
//   cardActions: {
//     display: 'flex',
//     gap: 6,
//     padding: '10px 12px 14px',
//     borderTop: '1px solid rgba(255,255,255,0.05)',
//   },
//   previewActionBtn: {
//     flex: 2,
//     padding: '7px',
//     background: 'rgba(99,102,241,0.2)',
//     color: '#a5b4fc',
//     border: '1px solid rgba(99,102,241,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 11,
//     fontWeight: 600,
//   },
//   useActionBtn: {
//     flex: 2,
//     padding: '7px',
//     background: 'rgba(16,185,129,0.2)',
//     color: '#6ee7b7',
//     border: '1px solid rgba(16,185,129,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 11,
//     fontWeight: 600,
//   },
//   editActionBtn: {
//     flex: 1,
//     padding: '7px',
//     background: 'rgba(59,130,246,0.2)',
//     color: '#60a5fa',
//     border: '1px solid rgba(59,130,246,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 11,
//   },
//   dupActionBtn: {
//     flex: 1,
//     padding: '7px',
//     background: 'rgba(245,158,11,0.15)',
//     color: '#fbbf24',
//     border: '1px solid rgba(245,158,11,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 11,
//   },
//   deleteActionBtn: {
//     flex: 1,
//     padding: '7px',
//     background: 'rgba(239,68,68,0.15)',
//     color: '#f87171',
//     border: '1px solid rgba(239,68,68,0.3)',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 11,
//   },
// };

// const previewStyles = {
//   overlay: {
//     position: 'fixed',
//     inset: 0,
//     background: 'rgba(0,0,0,0.88)',
//     zIndex: 99999,
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     padding: 20,
//   },
//   modal: {
//     background: '#0f172a',
//     borderRadius: 20,
//     border: '1px solid #1e3a5f',
//     width: '92vw',
//     maxWidth: 950,
//     maxHeight: '94vh',
//     display: 'flex',
//     flexDirection: 'column',
//     overflow: 'hidden',
//     boxShadow: '0 40px 120px rgba(0,0,0,0.8)',
//   },
//   modalHeader: {
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: '16px 24px',
//     borderBottom: '1px solid #1e293b',
//     flexWrap: 'wrap',
//     gap: 12,
//   },
//   modalTitle: {
//     color: '#f1f5f9',
//     fontWeight: 700,
//     fontSize: 16,
//   },
//   modalSubtitle: {
//     color: '#64748b',
//     fontSize: 11,
//     marginTop: 2,
//   },
//   modalActions: {
//     display: 'flex',
//     gap: 10,
//     alignItems: 'center',
//   },
//   pageButtons: {
//     display: 'flex',
//     gap: 4,
//   },
//   pageBtn: {
//     padding: '4px 10px',
//     borderRadius: 6,
//     border: 'none',
//     cursor: 'pointer',
//     fontSize: 12,
//     color: '#fff',
//   },
//   useBtn: {
//     padding: '8px 18px',
//     background: '#10b981',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontWeight: 700,
//     fontSize: 13,
//   },
//   closeBtn: {
//     padding: '8px 14px',
//     background: '#334155',
//     color: '#f1f5f9',
//     border: 'none',
//     borderRadius: 8,
//     cursor: 'pointer',
//     fontSize: 12,
//   },
//   previewContent: {
//     flex: 1,
//     overflowY: 'auto',
//     background: '#e2e8f0',
//     padding: '40px 24px',
//     display: 'flex',
//     justifyContent: 'center',
//   },
// };

// const fillerStyles = {
//   overlay: {
//     position: 'fixed',
//     inset: 0,
//     background: 'rgba(0,0,0,0.85)',
//     zIndex: 99998,
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     padding: 20,
//   },
//   modal: {
//     background: '#1e293b',
//     borderRadius: 20,
//     border: '1px solid #334155',
//     width: '90vw',
//     maxWidth: 1100,
//     maxHeight: '94vh',
//     display: 'flex',
//     flexDirection: 'column',
//     overflow: 'hidden',
//     boxShadow: '0 40px 80px rgba(0,0,0,0.6)',
//   },
//   modalHeader: {
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'space-between',
//     padding: '20px 24px',
//     borderBottom: '1px solid #334155',
//     flexShrink: 0,
//   },
//   modalTitle: {
//     color: '#f1f5f9',
//     fontSize: 18,
//     fontWeight: 700,
//   },
//   modalSubtitle: {
//     color: '#94a3b8',
//     fontSize: 13,
//     marginTop: 4,
//   },
//   modalBody: {
//     flex: 1,
//     overflowY: 'auto',
//     padding: 24,
//   },
//   modalFooter: {
//     display: 'flex',
//     gap: 12,
//     justifyContent: 'flex-end',
//     padding: '16px 24px',
//     borderTop: '1px solid #334155',
//     flexShrink: 0,
//   },
//   iconBtn: {
//     background: 'none',
//     border: 'none',
//     color: '#94a3b8',
//     fontSize: 20,
//     cursor: 'pointer',
//     padding: 4,
//   },
//   placeholdersBox: {
//     background: 'rgba(56,189,248,0.08)',
//     border: '1px solid rgba(56,189,248,0.2)',
//     borderRadius: 12,
//     padding: 16,
//     marginBottom: 24,
//   },
//   placeholdersTitle: {
//     fontSize: 12,
//     fontWeight: 600,
//     color: '#38bdf8',
//     marginBottom: 10,
//   },
//   placeholdersList: {
//     display: 'flex',
//     flexWrap: 'wrap',
//     gap: 8,
//   },
//   placeholderTag: {
//     fontSize: 11,
//     background: 'rgba(56,189,248,0.15)',
//     color: '#7dd3fc',
//     padding: '4px 12px',
//     borderRadius: 16,
//     fontFamily: 'monospace',
//   },
//   uploadArea: {
//     display: 'block',
//     padding: '32px',
//     background: 'rgba(59,130,246,0.08)',
//     border: '2px dashed rgba(59,130,246,0.3)',
//     borderRadius: 16,
//     textAlign: 'center',
//     cursor: 'pointer',
//     marginBottom: 20,
//     transition: 'all 0.2s',
//   },
//   errorBox: {
//     padding: 12,
//     background: 'rgba(239,68,68,0.1)',
//     border: '1px solid rgba(239,68,68,0.3)',
//     borderRadius: 8,
//     color: '#fca5a5',
//     fontSize: 13,
//     marginBottom: 16,
//   },
//   infoBox: {
//     display: 'flex',
//     gap: 12,
//     padding: 16,
//     background: 'rgba(139,92,246,0.08)',
//     border: '1px solid rgba(139,92,246,0.2)',
//     borderRadius: 12,
//     alignItems: 'center',
//   },
//   infoIcon: {
//     fontSize: 32,
//   },
//   infoText: {
//     fontSize: 12,
//     color: '#c4b5fd',
//     lineHeight: 1.4,
//   },
//   cancelBtn: {
//     padding: '10px 20px',
//     background: 'transparent',
//     border: '1px solid #334155',
//     borderRadius: 10,
//     color: '#64748b',
//     cursor: 'pointer',
//     fontSize: 13,
//   },
//   primaryBtn: {
//     padding: '10px 24px',
//     background: '#3b82f6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 600,
//   },
//   secondaryBtn: {
//     padding: '10px 20px',
//     background: '#8b5cf6',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 13,
//     fontWeight: 600,
//   },
//   printBtn: {
//     padding: '10px 20px',
//     background: '#f59e0b',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 13,
//     fontWeight: 600,
//   },
//   pdfBtn: {
//     padding: '10px 24px',
//     background: '#10b981',
//     color: '#fff',
//     border: 'none',
//     borderRadius: 10,
//     cursor: 'pointer',
//     fontSize: 14,
//     fontWeight: 700,
//   },
//   processingContainer: {
//     textAlign: 'center',
//     padding: '40px 20px',
//   },
//   processingSteps: {
//     margin: '24px 0',
//     textAlign: 'left',
//     display: 'inline-block',
//   },
//   step: {
//     color: '#94a3b8',
//     fontSize: 14,
//     marginBottom: 12,
//     paddingLeft: 8,
//   },
//   progressBar: {
//     height: 4,
//     background: '#334155',
//     borderRadius: 4,
//     overflow: 'hidden',
//     marginTop: 24,
//   },
//   progressFill: {
//     height: '100%',
//     background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
//     animation: 'progress 2s ease infinite',
//     borderRadius: 4,
//   },
//   thumbnailBar: {
//     display: 'flex',
//     gap: 8,
//     padding: '12px 24px',
//     background: '#0f172a',
//     borderBottom: '1px solid #334155',
//     flexShrink: 0,
//   },
//   thumbnailBtn: {
//     padding: '6px 16px',
//     borderRadius: 8,
//     border: 'none',
//     color: '#fff',
//     cursor: 'pointer',
//     fontSize: 12,
//     fontWeight: 500,
//   },
//   previewScrollArea: {
//     flex: 1,
//     overflowY: 'auto',
//     background: '#e2e8f0',
//     padding: '24px',
//     display: 'flex',
//     justifyContent: 'center',
//   },
//   previewPage: {
//     boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
//     margin: '0 auto',
//   },
//   extractedDataBox: {
//     background: 'rgba(16,185,129,0.08)',
//     border: '1px solid rgba(16,185,129,0.2)',
//     borderRadius: 12,
//     padding: 16,
//     margin: '0 24px 16px 24px',
//     maxHeight: 120,
//     overflowY: 'auto',
//     flexShrink: 0,
//   },
//   extractedDataTitle: {
//     fontSize: 12,
//     fontWeight: 600,
//     color: '#10b981',
//     marginBottom: 10,
//   },
//   extractedDataList: {
//     display: 'flex',
//     flexWrap: 'wrap',
//     gap: 12,
//   },
//   dataItem: {
//     display: 'flex',
//     alignItems: 'center',
//     gap: 8,
//     fontSize: 11,
//   },
//   dataKey: {
//     background: 'rgba(56,189,248,0.15)',
//     color: '#38bdf8',
//     padding: '2px 8px',
//     borderRadius: 12,
//     fontFamily: 'monospace',
//   },
//   dataValue: {
//     color: '#94a3b8',
//   },
// };













// pages/TemplateGallery.jsx
import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';
import toast, { Toaster } from 'react-hot-toast';
// import { BezierCurve } from 'html2canvas/dist/types/render/bezier-curve';

const API_URL = 'http://localhost:8000';

// ─── Helper Functions ─────────────────────────────────────────────────────────
function fillDummyContent(content, data) {
  if (!content) return '';
  let result = content;
  const mappings = {
    '{{name}}': data?.name || 'Name',
    '{{title}}': data?.title || 'Title',
    '{{contact}}': data?.contact || 'Contact Info',
    '{{professional_summary}}': data?.professional_summary || 'Professional Summary',
    '{{skills}}': data?.skills || 'Skills',
    '{{experience}}': data?.experience || 'Experience',
    '{{education}}': data?.education || 'Education',
    '{{projects}}': data?.projects || 'Projects',
    '{{certifications}}': data?.certifications || 'Certifications',
    '{{languages}}': data?.languages || 'Languages',
  };
  for (const [key, value] of Object.entries(mappings)) {
    result = result.replace(new RegExp(key, 'g'), value);
  }
  return result;
}

// ─── Template Preview Modal ───────────────────────────────────────────────────
function TemplatePreviewModal({ template, onClose, onUseTemplate }) {
  const [activeP, setActiveP] = useState(0);
  if (!template) return null;

  const pages = template.pages && template.pages.length > 0
    ? template.pages
    : [template.elements || []];

  const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;
  const scale = Math.min(550 / canvasSize.width, 650 / canvasSize.height);

  return (
    <div style={previewStyles.overlay} onClick={onClose}>
      <div style={previewStyles.modal} onClick={e => e.stopPropagation()}>
        <div style={previewStyles.modalHeader}>
          <div>
            <div style={previewStyles.modalTitle}>👁 {template.name}</div>
            <div style={previewStyles.modalSubtitle}>
              {pages.length} page{pages.length > 1 ? 's' : ''} · {template.placeholders?.length || 0} placeholders
            </div>
          </div>
          <div style={previewStyles.modalActions}>
            {pages.length > 1 && (
              <div style={previewStyles.pageButtons}>
                {pages.map((_, i) => (
                  <button key={i} onClick={() => setActiveP(i)} style={{
                    ...previewStyles.pageBtn,
                    background: activeP === i ? '#3b82f6' : '#334155'
                  }}>P{i + 1}</button>
                ))}
              </div>
            )}
            <button onClick={() => { onClose(); onUseTemplate(); }} style={previewStyles.useBtn}>🚀 Use Template</button>
            <button onClick={onClose} style={previewStyles.closeBtn}>✕ Close</button>
          </div>
        </div>
        <div style={previewStyles.previewContent}>
          <div style={{
            width: canvasSize.width * scale,
            minHeight: canvasSize.height * scale,
            background: background.image ? `url(${background.image}) center/cover` : (background.color || '#fff'),
            position: 'relative',
            boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
          }}>
            {(pages[activeP] || [])
              .filter(el => el.visible !== false)
              .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
              .map(el => {
                const base = {
                  position: 'absolute',
                  left: el.x * scale,
                  top: el.y * scale,
                  width: el.width * scale,
                  height: el.height * scale,
                  transform: `rotate(${el.rotation || 0}deg)`,
                  opacity: el.opacity ?? 1,
                  zIndex: el.zIndex || 0,
                  boxSizing: 'border-box',
                };
                if (el.type === 'text') {
                  const filled = el.isPlaceholder ? fillDummyContent(el.content) : el.content;
                  return (
                    <div key={el.id} style={{
                      ...base,
                      fontFamily: el.fontFamily || 'Arial',
                      fontSize: (el.fontSize || 12) * scale,
                      fontWeight: el.fontWeight || '400',
                      color: el.fontColor || '#1e293b',
                      textAlign: el.textAlign || 'left',
                      lineHeight: el.lineHeight || 1.5,
                      whiteSpace: 'pre-wrap',
                      wordBreak: 'break-word',
                      overflow: 'hidden',
                    }}>
                      {filled}
                    </div>
                  );
                }
                if (el.type === 'shape') {
                  const isTransparentFill = el.fillColor === 'transparent' || !el.fillColor;
                  const hasStroke = el.strokeColor && el.strokeWidth > 0;
                  if (isTransparentFill && hasStroke) {
                    return <div key={el.id} style={{ ...base, backgroundColor: 'transparent', border: `${el.strokeWidth}px solid ${el.strokeColor}`, borderRadius: el.borderRadius || 0 }} />;
                  }
                  return <div key={el.id} style={{ ...base, backgroundColor: el.fillColor || '#3b82f6', borderRadius: el.borderRadius || 0 }} />;
                }
                if (el.type === 'line') return <div key={el.id} style={{ ...base, backgroundColor: el.strokeColor || '#cbd5e1' }} />;
                if (el.type === 'image' && el.imageSrc) return (
                  <div key={el.id} style={{ ...base, overflow: 'hidden', borderRadius: el.borderRadius || 0 }}>
                    <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  </div>
                );
                return null;
              })}
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Resume Filler Modal (FIXED - Proper Z-Index and Visibility) ─────────────
function ResumeFillerModal({ template, onClose, onComplete }) {
  const [step, setStep] = useState('upload');
  const [resumeFile, setResumeFile] = useState(null);
  const [filledTemplate, setFilledTemplate] = useState(null);
  const [extractedData, setExtractedData] = useState(null);
  const [error, setError] = useState(null);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
  const [activePreviewPage, setActivePreviewPage] = useState(0);
  const previewRef = useRef(null);

  const handleExtractAndFill = async () => {
    if (!resumeFile) {
      toast.error('Please select a resume file');
      return;
    }
    
    setStep('extracting');
    setError(null);
    
    try {
      const formData = new FormData();
      formData.append('resume', resumeFile);
      
      toast.loading('Extracting resume data with AI...', { id: 'extract' });
      
      const extractRes = await fetch(`${API_URL}/api/extract-resume-data`, {
        method: 'POST',
        body: formData,
      });
      
      if (!extractRes.ok) throw new Error('Failed to extract resume data');
      const result = await extractRes.json();
      const extracted = result.data;
      
      setExtractedData(extracted);
      console.log('[ResumeFiller] Extracted data:', extracted);
      toast.success('Resume data extracted!', { id: 'extract' });
      
      toast.loading('Filling template with your data...', { id: 'fill' });
      
      const pages = template.pages && template.pages.length > 0
        ? template.pages
        : [template.elements || []];
      const allElements = pages.flat();
      
      const fillRes = await fetch(`${API_URL}/api/fill-template`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          elements: allElements,
          resumeData: extracted,
        }),
      });
      
      if (!fillRes.ok) throw new Error('Failed to fill template');
      const { elements: filledElements } = await fillRes.json();
      
      const filledMap = {};
      filledElements.forEach(el => { filledMap[el.id] = el; });
      
      const filledPages = pages.map(page =>
        page.map(el => filledMap[el.id] || el)
      );
      
      setFilledTemplate({
        ...template,
        pages: filledPages,
        elements: filledElements,
      });
      
      toast.success('Template filled successfully!', { id: 'fill' });
      setStep('preview');
      
    } catch (err) {
      console.error('[ResumeFiller] Error:', err);
      setError(err.message);
      setStep('upload');
      toast.error('Failed to process resume: ' + err.message);
    }
  };

  const downloadAsPDF = async () => {
    if (!filledTemplate || !previewRef.current) return;
    
    setIsGeneratingPDF(true);
    toast.loading('Generating PDF...', { id: 'pdf-gen' });
    
    try {
      const pages = filledTemplate.pages;
      const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate;
      
      const pdf = new jsPDF({
        unit: 'px',
        format: 'a4',
        orientation: 'portrait'
      });
      
      let isFirstPage = true;
      
      for (let i = 0; i < pages.length; i++) {
        const pageElement = previewRef.current.querySelector(`[data-page="${i}"]`);
        if (!pageElement) continue;
        
        const canvas = await html2canvas(pageElement, {
          scale: 3,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
        });
        
        const imgData = canvas.toDataURL('image/png');
        const imgWidth = pdf.internal.pageSize.getWidth();
        const imgHeight = (canvas.height * imgWidth) / canvas.width;
        
        if (!isFirstPage) pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight, undefined, 'FAST');
        isFirstPage = false;
      }
      
      const fileName = `${filledTemplate.name.replace(/[^a-z0-9]/gi, '_')}_resume.pdf`;
      pdf.save(fileName);
      toast.success('PDF downloaded successfully!', { id: 'pdf-gen' });
      
      if (onComplete) onComplete(filledTemplate);
      
    } catch (error) {
      console.error('PDF generation error:', error);
      toast.error('Failed to generate PDF', { id: 'pdf-gen' });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const downloadAsHTML = () => {
    if (!filledTemplate) return;
    
    const pages = filledTemplate.pages;
    const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate;
    
    let htmlContent = `<!DOCTYPE html>
    <html>
    <head>
      <meta charset="UTF-8">
      <title>${filledTemplate.name} - Resume</title>
      <style>
        * { margin: 0; padding: 0; box-sizing: border-box; }
        body { background: #e2e8f0; padding: 40px 20px; font-family: Arial, sans-serif; }
        .page {
          width: ${canvasSize.width}px;
          min-height: ${canvasSize.height}px;
          background: ${background.image ? `url(${background.image}) center/cover` : (background.color || '#fff')};
          position: relative;
          margin: 0 auto 20px auto;
          box-shadow: 0 10px 40px rgba(0,0,0,0.2);
          page-break-after: always;
        }
        @media print {
          body { background: white; padding: 0; }
          .page { box-shadow: none; margin: 0; page-break-after: always; }
        }
      </style>
    </head>
    <body>`;
    
    pages.forEach((pageElements, idx) => {
      htmlContent += `<div class="page">`;
      pageElements.forEach(el => {
        if (el.visible === false) return;
        
        let style = `
          position: absolute;
          left: ${el.x}px;
          top: ${el.y}px;
          width: ${el.width}px;
          height: ${el.height}px;
          transform: rotate(${el.rotation || 0}deg);
          opacity: ${el.opacity ?? 1};
          z-index: ${el.zIndex || 0};
          box-sizing: border-box;
        `;
        
        if (el.type === 'text') {
          style += `
            font-family: ${el.fontFamily || 'Arial'};
            font-size: ${el.fontSize || 12}px;
            font-weight: ${el.fontWeight || '400'};
            color: ${el.fontColor || '#1e293b'};
            text-align: ${el.textAlign || 'left'};
            line-height: ${el.lineHeight || 1.5};
            white-space: pre-wrap;
            word-break: break-word;
            padding: ${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px;
          `;
          htmlContent += `<div style="${style}">${(el.content || '').replace(/\n/g, '<br/>')}</div>`;
        } else if (el.type === 'shape') {
          const isTransparentFill = el.fillColor === 'transparent' || !el.fillColor;
          const hasStroke = el.strokeColor && el.strokeWidth > 0;
          if (isTransparentFill && hasStroke) {
            style += `background-color: transparent; border: ${el.strokeWidth}px solid ${el.strokeColor}; border-radius: ${el.borderRadius || 0}px;`;
          } else {
            style += `background-color: ${el.fillColor || '#3b82f6'}; border-radius: ${el.borderRadius || 0}px;`;
          }
          htmlContent += `<div style="${style}"></div>`;
        } else if (el.type === 'line') {
          style += `background-color: ${el.strokeColor || '#cbd5e1'};`;
          htmlContent += `<div style="${style}"></div>`;
        } else if (el.type === 'image' && el.imageSrc) {
          htmlContent += `<div style="${style} overflow: hidden; border-radius: ${el.borderRadius || 0}px;">
            <img src="${el.imageSrc}" style="width: 100%; height: 100%; object-fit: cover;" />
          </div>`;
        }
      });
      htmlContent += `</div>`;
    });
    
    htmlContent += `</body></html>`;
    
    const blob = new Blob([htmlContent], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filledTemplate.name.replace(/[^a-z0-9]/gi, '_')}_resume.html`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('HTML downloaded!');
  };

  const handlePrint = () => {
    window.print();
  };

  const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate || template;
  const pages = filledTemplate?.pages || [];
  const placeholders = template?.placeholders || [];

  return (
    <div style={fillerStyles.overlay} onClick={() => step === 'upload' && onClose()}>
      <div style={fillerStyles.modal} onClick={e => e.stopPropagation()}>
        
        {/* UPLOAD STEP */}
        {step === 'upload' && (
          <>
            <div style={fillerStyles.modalHeader}>
              <div>
                <div style={fillerStyles.modalTitle}>📄 Upload Your Resume</div>
                <div style={fillerStyles.modalSubtitle}>
                  Fill <strong>{template.name}</strong> with your actual resume data
                </div>
              </div>
              <button onClick={onClose} style={fillerStyles.iconBtn}>✕</button>
            </div>
            
            <div style={fillerStyles.modalBody}>
              {placeholders.length > 0 && (
                <div style={fillerStyles.placeholdersBox}>
                  <div style={fillerStyles.placeholdersTitle}>📌 Template Placeholders to Fill:</div>
                  <div style={fillerStyles.placeholdersList}>
                    {placeholders.map((p, i) => (
                      <span key={i} style={fillerStyles.placeholderTag}>{p}</span>
                    ))}
                  </div>
                </div>
              )}
              
              <label style={fillerStyles.uploadArea}>
                {resumeFile ? (
                  <>
                    <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
                    <div style={{ color: '#60a5fa', fontWeight: 600 }}>{resumeFile.name}</div>
                    <div style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>Click to change</div>
                  </>
                ) : (
                  <>
                    <div style={{ fontSize: 48, marginBottom: 12 }}>📁</div>
                    <div style={{ color: '#60a5fa', fontWeight: 600, marginBottom: 4 }}>Choose Resume (PDF)</div>
                    <div style={{ color: '#64748b', fontSize: 12 }}>AI will extract your data</div>
                  </>
                )}
                <input type="file" accept=".pdf" hidden onChange={e => setResumeFile(e.target.files[0])} />
              </label>
              
              {error && (
                <div style={fillerStyles.errorBox}>
                  ⚠️ {error}
                </div>
              )}
            </div>
            
            <div style={fillerStyles.modalFooter}>
              <button onClick={onClose} style={fillerStyles.cancelBtn}>Cancel</button>
              <button 
                onClick={handleExtractAndFill} 
                disabled={!resumeFile}
                style={{
                  ...fillerStyles.primaryBtn,
                  opacity: resumeFile ? 1 : 0.5,
                  cursor: resumeFile ? 'pointer' : 'default'
                }}
              >
                🤖 Extract Data & Fill Template
              </button>
            </div>
          </>
        )}
        
        {/* EXTRACTING STEP */}
        {step === 'extracting' && (
          <>
            <div style={fillerStyles.modalHeader}>
              <div>
                <div style={fillerStyles.modalTitle}>⚙️ Processing Your Resume</div>
                <div style={fillerStyles.modalSubtitle}>Using AI to extract and match your data</div>
              </div>
            </div>
            
            <div style={fillerStyles.modalBody}>
              <div style={fillerStyles.processingContainer}>
                <div style={{ fontSize: 64, marginBottom: 24 }}>🤖</div>
                <h3 style={{ color: '#f1f5f9', marginBottom: 12 }}>AI is analyzing your resume...</h3>
                <div style={fillerStyles.processingSteps}>
                  <div style={fillerStyles.step}>🔍 Extracting personal information</div>
                  <div style={fillerStyles.step}>📝 Parsing work experience & education</div>
                  <div style={fillerStyles.step}>🎯 Matching content to template placeholders</div>
                  <div style={fillerStyles.step}>✨ Generating your filled resume</div>
                </div>
                <div style={fillerStyles.progressBar}>
                  <div style={fillerStyles.progressFill}></div>
                </div>
              </div>
            </div>
          </>
        )}
        
        {/* PREVIEW STEP */}
        {step === 'preview' && filledTemplate && (
          <>
            <div style={fillerStyles.modalHeader}>
              <div>
                <div style={fillerStyles.modalTitle}>🎉 Your Resume is Ready!</div>
                <div style={fillerStyles.modalSubtitle}>
                  Template filled with your extracted data
                </div>
              </div>
              <button onClick={onClose} style={fillerStyles.iconBtn}>✕</button>
            </div>
            
            {pages.length > 1 && (
              <div style={fillerStyles.thumbnailBar}>
                {pages.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActivePreviewPage(idx)}
                    style={{
                      ...fillerStyles.thumbnailBtn,
                      background: activePreviewPage === idx ? '#3b82f6' : '#334155',
                    }}
                  >
                    Page {idx + 1}
                  </button>
                ))}
              </div>
            )}
            
            <div style={fillerStyles.previewScrollArea} ref={previewRef}>
              {pages.map((pageElements, pageIndex) => (
                <div
                  key={pageIndex}
                  data-page={pageIndex}
                  style={{
                    ...fillerStyles.previewPage,
                    display: activePreviewPage === pageIndex ? 'block' : 'none',
                    width: canvasSize.width,
                    minHeight: canvasSize.height,
                    background: background.image ? `url(${background.image}) center/cover` : (background.color || '#fff'),
                    position: 'relative',
                  }}
                >
                  {pageElements
                    .filter(el => el.visible !== false)
                    .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
                    .map(el => {
                      const baseStyle = {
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
                        return (
                          <div
                            key={el.id}
                            style={{
                              ...baseStyle,
                              fontFamily: el.fontFamily || 'Arial',
                              fontSize: el.fontSize || 12,
                              fontWeight: el.fontWeight || '400',
                              color: el.fontColor || '#1e293b',
                              textAlign: el.textAlign || 'left',
                              lineHeight: el.lineHeight || 1.5,
                              letterSpacing: el.letterSpacing || 0,
                              backgroundColor: el.backgroundColor || 'transparent',
                              borderRadius: el.borderRadius || 0,
                              whiteSpace: 'pre-wrap',
                              wordBreak: 'break-word',
                              overflow: 'hidden',
                              padding: `${el.paddingTop || 0}px ${el.paddingRight || 0}px ${el.paddingBottom || 0}px ${el.paddingLeft || 0}px`,
                            }}
                          >
                            {el.content}
                          </div>
                        );
                      }
                      
                      if (el.type === 'shape') {
                        const isTransparentFill = el.fillColor === 'transparent' || !el.fillColor;
                        const hasStroke = el.strokeColor && el.strokeWidth > 0;
                        if (isTransparentFill && hasStroke) {
                          return (
                            <div
                              key={el.id}
                              style={{
                                ...baseStyle,
                                backgroundColor: 'transparent',
                                border: `${el.strokeWidth}px ${el.borderStyle || 'solid'} ${el.strokeColor}`,
                                borderRadius: el.borderRadius || 0,
                              }}
                            />
                          );
                        }
                        return (
                          <div
                            key={el.id}
                            style={{
                              ...baseStyle,
                              backgroundColor: el.fillColor || '#3b82f6',
                              borderRadius: el.borderRadius || 0,
                              border: el.strokeWidth ? `${el.strokeWidth}px solid ${el.strokeColor || '#000'}` : 'none',
                            }}
                          />
                        );
                      }
                      
                      if (el.type === 'line') {
                        return (
                          <div
                            key={el.id}
                            style={{
                              ...baseStyle,
                              backgroundColor: el.strokeColor || '#cbd5e1',
                            }}
                          />
                        );
                      }
                      
                      if (el.type === 'image' && el.imageSrc) {
                        return (
                          <div
                            key={el.id}
                            style={{
                              ...baseStyle,
                              overflow: 'hidden',
                              borderRadius: el.borderRadius || 0,
                            }}
                          >
                            <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                          </div>
                        );
                      }
                      
                      return null;
                    })}
                </div>
              ))}
            </div>
            
            {extractedData && (
              <div style={fillerStyles.extractedDataBox}>
                <div style={fillerStyles.extractedDataTitle}>✅ Data Extracted from Your Resume:</div>
                <div style={fillerStyles.extractedDataList}>
                  {Object.entries(extractedData)
                    .filter(([, v]) => v && String(v).trim())
                    .map(([k, v]) => (
                      <div key={k} style={fillerStyles.dataItem}>
                        <span style={fillerStyles.dataKey}>{k}</span>
                        <span style={fillerStyles.dataValue}>{String(v).slice(0, 60)}...</span>
                      </div>
                    ))}
                </div>
              </div>
            )}
            
            <div style={fillerStyles.modalFooter}>
              <button onClick={onClose} style={fillerStyles.cancelBtn}>Close</button>
              <button onClick={downloadAsHTML} style={fillerStyles.secondaryBtn}>📄 HTML</button>
              <button onClick={handlePrint} style={fillerStyles.printBtn}>🖨️ Print</button>
              <button 
                onClick={downloadAsPDF} 
                disabled={isGeneratingPDF}
                style={{
                  ...fillerStyles.pdfBtn,
                  opacity: isGeneratingPDF ? 0.7 : 1,
                }}
              >
                {isGeneratingPDF ? '⏳ Generating...' : '📑 Download PDF'}
              </button>
            </div>
          </>
        )}
        
        <style>{`
          @media print {
            body * {
              visibility: hidden;
            }
            [data-page], [data-page] * {
              visibility: visible;
            }
            [data-page] {
              position: absolute;
              top: 0;
              left: 0;
              width: 100%;
              page-break-after: always;
            }
          }
          @keyframes progress {
            0% { width: 0%; }
            50% { width: 70%; }
            100% { width: 100%; }
          }
        `}</style>
      </div>
    </div>
  );
}

// ─── MAIN GALLERY COMPONENT ───────────────────────────────────────────────────
export default function TemplateGallery() {
  const navigate = useNavigate();
  const [templates, setTemplates] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [uploading, setUploading] = useState(false);
  const [previewTemplate, setPreviewTemplate] = useState(null);
  const [selectedTemplateForFill, setSelectedTemplateForFill] = useState(null);
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    loadTemplates();
  }, []);

  const loadTemplates = () => {
    try {
      const saved = localStorage.getItem('tb_templates');
      if (saved) {
        const parsed = JSON.parse(saved);
        setTemplates(parsed);
      }
    } catch (e) {
      console.error('Failed to load templates:', e);
    }
  };

  const handleUploadTemplate = async (file) => {
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append('file', file);
    
    try {
      const res = await fetch(`${API_URL}/api/upload`, { method: 'POST', body: fd });
      if (res.ok) {
        const data = await res.json();
        sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
        navigate('/builder?mode=uploaded');
      } else {
        const err = await res.text();
        toast.error('Upload failed: ' + err);
      }
    } catch (e) {
      toast.error('Upload failed: ' + e.message);
    } finally {
      setUploading(false);
    }
  };

  const handleEditTemplate = (template, e) => {
    e.stopPropagation();
    navigate(`/builder?templateId=${template.id}`);
  };

  const handleDeleteTemplate = (id, e) => {
    e.stopPropagation();
    if (window.confirm('Delete this template?')) {
      const updated = templates.filter(t => t.id !== id);
      localStorage.setItem('tb_templates', JSON.stringify(updated));
      setTemplates(updated);
      toast.success('Template deleted');
    }
  };

  const handleDuplicateTemplate = (template, e) => {
    e.stopPropagation();
    const dup = {
      ...template,
      id: Date.now().toString(),
      name: `${template.name} (Copy)`,
      createdAt: new Date().toISOString(),
    };
    const updated = [...templates, dup];
    localStorage.setItem('tb_templates', JSON.stringify(updated));
    setTemplates(updated);
    toast.success('Template duplicated');
  };

  const handleUseTemplate = (template) => {
    setSelectedTemplateForFill(template);
  };

  const filteredTemplates = templates.filter(t => {
    const matchSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
    const matchFilter = filter === 'all' ? true
      : filter === 'with-placeholders' ? (t.placeholders?.length > 0)
      : filter === 'multi-page' ? (t.pageCount > 1 || t.pages?.length > 1)
      : true;
    return matchSearch && matchFilter;
  });

  return (
    <div style={styles.root}>
      <Toaster position="top-right" />
      
      {previewTemplate && (
        <TemplatePreviewModal
          template={previewTemplate}
          onClose={() => setPreviewTemplate(null)}
          onUseTemplate={() => handleUseTemplate(previewTemplate)}
        />
      )}
      
      {selectedTemplateForFill && (
        <ResumeFillerModal
          template={selectedTemplateForFill}
          onClose={() => setSelectedTemplateForFill(null)}
          onComplete={(filledTemplate) => {
            console.log('Template filled successfully:', filledTemplate);
          }}
        />
      )}
      
      <div style={styles.container}>
        <div style={styles.header}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
            <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
            <div>
              <h1 style={styles.title}>My Templates</h1>
              <div style={styles.subtitle}>
                {templates.length} template{templates.length !== 1 ? 's' : ''} saved
              </div>
            </div>
          </div>
          <div style={styles.headerActions}>
            <label style={styles.uploadBtn}>
              {uploading ? '⚙️ Processing...' : '📄 Upload Template'}
              <input type="file" accept=".pdf,.png,.jpg,.jpeg" hidden onChange={e => handleUploadTemplate(e.target.files[0])} disabled={uploading} />
            </label>
            <button style={styles.newBtn} onClick={() => navigate('/builder?mode=new')}>
              ✨ Create New
            </button>
          </div>
        </div>
        
        <div style={styles.searchSection}>
          <input
            type="text"
            placeholder="🔍 Search templates..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
          <div style={styles.filterButtons}>
            {[
              ['all', 'All Templates'],
              ['with-placeholders', 'Has Placeholders'],
              ['multi-page', 'Multi-Page']
            ].map(([value, label]) => (
              <button
                key={value}
                onClick={() => setFilter(value)}
                style={{
                  ...styles.filterBtn,
                  background: filter === value ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.05)',
                  borderColor: filter === value ? 'rgba(56,189,248,0.4)' : 'transparent',
                  color: filter === value ? '#38bdf8' : '#94a3b8',
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        
        {templates.length === 0 ? (
          <div style={styles.emptyState}>
            <div style={styles.emptyIcon}>📁</div>
            <h3 style={styles.emptyTitle}>No templates yet</h3>
            <p style={styles.emptyText}>Upload a PDF template or create one from scratch</p>
            <div style={styles.emptyActions}>
              <label style={styles.emptyUploadBtn}>
                📄 Upload PDF Template
                <input type="file" accept=".pdf" hidden onChange={e => handleUploadTemplate(e.target.files[0])} />
              </label>
              <button style={styles.emptyCreateBtn} onClick={() => navigate('/builder?mode=new')}>
                ✨ Create New Template
              </button>
            </div>
          </div>
        ) : filteredTemplates.length === 0 ? (
          <div style={styles.noResults}>
            No templates match your search.
          </div>
        ) : (
          <div style={styles.templateGrid}>
            {filteredTemplates.map(template => {
              const firstPageEls = (template.pages && template.pages.length > 0)
                ? (template.pages[0] || [])
                : (template.elements || []);
              
              const hasPlaceholders = template.placeholders?.length > 0;
              const isMultiPage = (template.pageCount > 1 || (template.pages?.length > 1));
              
              return (
                <div key={template.id} style={styles.templateCard}>
                  <div
                    style={styles.cardPreview}
                    onClick={() => setPreviewTemplate(template)}
                  >
                    <div style={styles.miniCanvas}>
                      <div style={{
                        transform: 'scale(0.22)',
                        transformOrigin: 'top left',
                        width: 794,
                        position: 'absolute',
                        top: 0,
                        left: 0,
                      }}>
                        <div style={{ width: 794, background: template.background?.color || '#fff', position: 'relative', minHeight: 794 }}>
                          {firstPageEls.slice(0, 30).map(el => {
                            if (el.type === 'text') {
                              return (
                                <div
                                  key={el.id}
                                  style={{
                                    position: 'absolute',
                                    left: el.x,
                                    top: el.y,
                                    width: el.width,
                                    height: el.height,
                                    fontFamily: el.fontFamily || 'Arial',
                                    fontSize: el.fontSize || 12,
                                    color: el.fontColor || '#1e293b',
                                    backgroundColor: el.isPlaceholder ? 'rgba(56,189,248,0.1)' : 'transparent',
                                    border: el.isPlaceholder ? '1px dashed #38bdf8' : 'none',
                                    whiteSpace: 'pre-wrap',
                                    overflow: 'hidden',
                                  }}
                                >
                                  {el.isPlaceholder ? (el.displayContent || 'Placeholder') : (el.content || '').slice(0, 20)}
                                </div>
                              );
                            }
                            if (el.type === 'shape') {
                              return (
                                <div
                                  key={el.id}
                                  style={{
                                    position: 'absolute',
                                    left: el.x,
                                    top: el.y,
                                    width: el.width,
                                    height: el.height,
                                    backgroundColor: el.fillColor === 'transparent' ? '#cbd5e1' : (el.fillColor || '#3b82f6'),
                                    borderRadius: el.borderRadius || 0,
                                  }}
                                />
                              );
                            }
                            return null;
                          })}
                        </div>
                      </div>
                    </div>
                    <div style={styles.previewOverlay}>
                      <div style={styles.previewBadges}>
                        {isMultiPage && (
                          <span style={styles.pageBadge}>📄 {template.pages?.length || template.pageCount} pages</span>
                        )}
                        {hasPlaceholders && (
                          <span style={styles.placeholderBadge}>📌 {template.placeholders.length} fields</span>
                        )}
                      </div>
                    </div>
                  </div>
                  
                  <div style={styles.cardInfo}>
                    <h3 style={styles.templateName}>{template.name}</h3>
                    <p style={styles.templateDate}>{new Date(template.createdAt).toLocaleDateString()}</p>
                    {hasPlaceholders && (
                      <div style={styles.placeholderTags}>
                        {template.placeholders.slice(0, 3).map((p, i) => (
                          <span key={i} style={styles.placeholderTagMini}>{p}</span>
                        ))}
                        {template.placeholders.length > 3 && (
                          <span style={styles.moreTag}>+{template.placeholders.length - 3}</span>
                        )}
                      </div>
                    )}
                  </div>
                  
                  <div style={styles.cardActions}>
                    <button style={styles.previewActionBtn} onClick={() => setPreviewTemplate(template)}>👁 Preview</button>
                    {hasPlaceholders && (
                      <button style={styles.useActionBtn} onClick={() => handleUseTemplate(template)}>🚀 Use Template</button>
                    )}
                    <button style={styles.editActionBtn} onClick={e => handleEditTemplate(template, e)}>✏️ Edit</button>
                    <button style={styles.dupActionBtn} onClick={e => handleDuplicateTemplate(template, e)}>⧉</button>
                    <button style={styles.deleteActionBtn} onClick={e => handleDeleteTemplate(template.id, e)}>🗑</button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

// Styles
const styles = {
  root: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
  },
  container: {
    maxWidth: 1300,
    margin: '0 auto',
    padding: '32px 24px',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
    flexWrap: 'wrap',
    gap: 16,
  },
  logo: {
    fontSize: 36,
    cursor: 'pointer',
    color: '#38bdf8',
  },
  title: {
    fontSize: 28,
    color: '#f1f5f9',
    margin: 0,
  },
  subtitle: {
    color: '#64748b',
    fontSize: 13,
    marginTop: 4,
  },
  headerActions: {
    display: 'flex',
    gap: 12,
  },
  uploadBtn: {
    padding: '10px 20px',
    background: '#8b5cf6',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
  },
  newBtn: {
    padding: '10px 20px',
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
  },
  searchSection: {
    display: 'flex',
    gap: 16,
    marginBottom: 32,
    flexWrap: 'wrap',
    alignItems: 'center',
  },
  searchInput: {
    flex: 1,
    maxWidth: 320,
    padding: '10px 16px',
    background: 'rgba(255,255,255,0.06)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 12,
    color: '#f1f5f9',
    fontSize: 13,
    outline: 'none',
  },
  filterButtons: {
    display: 'flex',
    gap: 8,
  },
  filterBtn: {
    padding: '8px 16px',
    borderRadius: 20,
    border: '1px solid transparent',
    cursor: 'pointer',
    fontSize: 12,
    transition: 'all 0.2s',
  },
  emptyState: {
    textAlign: 'center',
    padding: '80px 40px',
    background: 'rgba(255,255,255,0.03)',
    borderRadius: 24,
  },
  emptyIcon: {
    fontSize: 64,
    marginBottom: 16,
  },
  emptyTitle: {
    color: '#f1f5f9',
    fontSize: 20,
    marginBottom: 8,
  },
  emptyText: {
    color: '#94a3b8',
    marginBottom: 24,
  },
  emptyActions: {
    display: 'flex',
    gap: 12,
    justifyContent: 'center',
  },
  emptyUploadBtn: {
    padding: '10px 24px',
    background: '#8b5cf6',
    color: '#fff',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
  },
  emptyCreateBtn: {
    padding: '10px 24px',
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 600,
  },
  noResults: {
    textAlign: 'center',
    padding: 60,
    color: '#64748b',
  },
  templateGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))',
    gap: 24,
  },
  templateCard: {
    background: 'rgba(255,255,255,0.05)',
    borderRadius: 16,
    border: '1px solid rgba(255,255,255,0.08)',
    overflow: 'hidden',
    transition: 'transform 0.2s, box-shadow 0.2s',
    cursor: 'pointer',
  },
  cardPreview: {
    height: 200,
    overflow: 'hidden',
    position: 'relative',
    background: '#fff',
    cursor: 'pointer',
  },
  miniCanvas: {
    position: 'relative',
    width: '100%',
    height: '100%',
    overflow: 'hidden',
  },
  previewOverlay: {
    position: 'absolute',
    inset: 0,
    background: 'linear-gradient(to top, rgba(0,0,0,0.6) 0%, transparent 50%)',
    display: 'flex',
    alignItems: 'flex-end',
    padding: 12,
  },
  previewBadges: {
    display: 'flex',
    gap: 6,
    flexWrap: 'wrap',
  },
  pageBadge: {
    background: 'rgba(139,92,246,0.9)',
    color: '#fff',
    fontSize: 10,
    padding: '3px 10px',
    borderRadius: 12,
    fontWeight: 600,
  },
  placeholderBadge: {
    background: 'rgba(56,189,248,0.9)',
    color: '#fff',
    fontSize: 10,
    padding: '3px 10px',
    borderRadius: 12,
    fontWeight: 600,
  },
  cardInfo: {
    padding: '14px 16px',
  },
  templateName: {
    fontSize: 15,
    color: '#f1f5f9',
    margin: '0 0 4px',
    fontWeight: 600,
  },
  templateDate: {
    fontSize: 11,
    color: '#64748b',
    margin: 0,
  },
  placeholderTags: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 4,
    marginTop: 8,
  },
  placeholderTagMini: {
    fontSize: 9,
    background: 'rgba(56,189,248,0.15)',
    color: '#7dd3fc',
    padding: '2px 8px',
    borderRadius: 12,
    fontFamily: 'monospace',
  },
  moreTag: {
    fontSize: 9,
    color: '#64748b',
    padding: '2px 6px',
  },
  cardActions: {
    display: 'flex',
    gap: 6,
    padding: '10px 12px 14px',
    borderTop: '1px solid rgba(255,255,255,0.05)',
  },
  previewActionBtn: {
    flex: 2,
    padding: '7px',
    background: 'rgba(99,102,241,0.2)',
    color: '#a5b4fc',
    border: '1px solid rgba(99,102,241,0.3)',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 11,
    fontWeight: 600,
  },
  useActionBtn: {
    flex: 2,
    padding: '7px',
    background: 'rgba(16,185,129,0.2)',
    color: '#6ee7b7',
    border: '1px solid rgba(16,185,129,0.3)',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 11,
    fontWeight: 600,
  },
  editActionBtn: {
    flex: 1,
    padding: '7px',
    background: 'rgba(59,130,246,0.2)',
    color: '#60a5fa',
    border: '1px solid rgba(59,130,246,0.3)',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 11,
  },
  dupActionBtn: {
    flex: 1,
    padding: '7px',
    background: 'rgba(245,158,11,0.15)',
    color: '#fbbf24',
    border: '1px solid rgba(245,158,11,0.3)',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 11,
  },
  deleteActionBtn: {
    flex: 1,
    padding: '7px',
    background: 'rgba(239,68,68,0.15)',
    color: '#f87171',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 11,
  },
};

const previewStyles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.88)',
    zIndex: 99999,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modal: {
    background: '#0f172a',
    borderRadius: 20,
    border: '1px solid #1e3a5f',
    width: '92vw',
    maxWidth: 950,
    maxHeight: '94vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: '0 40px 120px rgba(0,0,0,0.8)',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '16px 24px',
    borderBottom: '1px solid #1e293b',
    flexWrap: 'wrap',
    gap: 12,
  },
  modalTitle: {
    color: '#f1f5f9',
    fontWeight: 700,
    fontSize: 16,
  },
  modalSubtitle: {
    color: '#64748b',
    fontSize: 11,
    marginTop: 2,
  },
  modalActions: {
    display: 'flex',
    gap: 10,
    alignItems: 'center',
  },
  pageButtons: {
    display: 'flex',
    gap: 4,
  },
  pageBtn: {
    padding: '4px 10px',
    borderRadius: 6,
    border: 'none',
    cursor: 'pointer',
    fontSize: 12,
    color: '#fff',
  },
  useBtn: {
    padding: '8px 18px',
    background: '#10b981',
    color: '#fff',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: 13,
  },
  closeBtn: {
    padding: '8px 14px',
    background: '#334155',
    color: '#f1f5f9',
    border: 'none',
    borderRadius: 8,
    cursor: 'pointer',
    fontSize: 12,
  },
  previewContent: {
    flex: 1,
    overflowY: 'auto',
    background: '#e2e8f0',
    padding: '40px 24px',
    display: 'flex',
    justifyContent: 'center',
  },
};

const fillerStyles = {
  overlay: {
    position: 'fixed',
    inset: 0,
    background: 'rgba(0,0,0,0.85)',
    zIndex: 99998,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 20,
  },
  modal: {
    background: '#1e293b',
    borderRadius: 20,
    border: '1px solid #334155',
    width: '90vw',
    maxWidth: 1100,
    maxHeight: '94vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
    boxShadow: '0 40px 80px rgba(0,0,0,0.6)',
  },
  modalHeader: {
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: '20px 24px',
    borderBottom: '1px solid #334155',
    flexShrink: 0,
  },
  modalTitle: {
    color: '#f1f5f9',
    fontSize: 18,
    fontWeight: 700,
  },
  modalSubtitle: {
    color: '#94a3b8',
    fontSize: 13,
    marginTop: 4,
  },
  modalBody: {
    flex: 1,
    overflowY: 'auto',
    padding: 24,
  },
  modalFooter: {
    display: 'flex',
    gap: 12,
    justifyContent: 'flex-end',
    padding: '16px 24px',
    borderTop: '1px solid #334155',
    flexShrink: 0,
  },
  iconBtn: {
    background: 'none',
    border: 'none',
    color: '#94a3b8',
    fontSize: 20,
    cursor: 'pointer',
    padding: 4,
  },
  placeholdersBox: {
    background: 'rgba(56,189,248,0.08)',
    border: '1px solid rgba(56,189,248,0.2)',
    borderRadius: 12,
    padding: 16,
    marginBottom: 24,
  },
  placeholdersTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: '#38bdf8',
    marginBottom: 10,
  },
  placeholdersList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 8,
  },
  placeholderTag: {
    fontSize: 11,
    background: 'rgba(56,189,248,0.15)',
    color: '#7dd3fc',
    padding: '4px 12px',
    borderRadius: 16,
    fontFamily: 'monospace',
  },
  uploadArea: {
    display: 'block',
    padding: '32px',
    background: 'rgba(59,130,246,0.08)',
    border: '2px dashed rgba(59,130,246,0.3)',
    borderRadius: 16,
    textAlign: 'center',
    cursor: 'pointer',
    marginBottom: 20,
    transition: 'all 0.2s',
  },
  errorBox: {
    padding: 12,
    background: 'rgba(239,68,68,0.1)',
    border: '1px solid rgba(239,68,68,0.3)',
    borderRadius: 8,
    color: '#fca5a5',
    fontSize: 13,
    marginBottom: 16,
  },
  cancelBtn: {
    padding: '10px 20px',
    background: 'transparent',
    border: '1px solid #334155',
    borderRadius: 10,
    color: '#64748b',
    cursor: 'pointer',
    fontSize: 13,
  },
  primaryBtn: {
    padding: '10px 24px',
    background: '#3b82f6',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 600,
  },
  secondaryBtn: {
    padding: '10px 20px',
    background: '#8b5cf6',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
  },
  printBtn: {
    padding: '10px 20px',
    background: '#f59e0b',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    fontSize: 13,
    fontWeight: 600,
  },
  pdfBtn: {
    padding: '10px 24px',
    background: '#10b981',
    color: '#fff',
    border: 'none',
    borderRadius: 10,
    cursor: 'pointer',
    fontSize: 14,
    fontWeight: 700,
  },
  processingContainer: {
    textAlign: 'center',
    padding: '40px 20px',
  },
  processingSteps: {
    margin: '24px 0',
    textAlign: 'left',
    display: 'inline-block',
  },
  step: {
    color: '#94a3b8',
    fontSize: 14,
    marginBottom: 12,
    paddingLeft: 8,
  },
  progressBar: {
    height: 4,
    background: '#334155',
    borderRadius: 4,
    overflow: 'hidden',
    marginTop: 24,
  },
  progressFill: {
    height: '100%',
    background: 'linear-gradient(90deg, #3b82f6, #8b5cf6)',
    animation: 'progress 2s ease infinite',
    borderRadius: 4,
  },
  thumbnailBar: {
    display: 'flex',
    gap: 8,
    padding: '12px 24px',
    background: '#0f172a',
    borderBottom: '1px solid #334155',
    flexShrink: 0,
  },
  thumbnailBtn: {
    padding: '6px 16px',
    borderRadius: 8,
    border: 'none',
    color: '#fff',
    cursor: 'pointer',
    fontSize: 12,
    fontWeight: 500,
  },
  previewScrollArea: {
    flex: 1,
    overflowY: 'auto',
    background: '#e2e8f0',
    padding: '24px',
    display: 'flex',
    justifyContent: 'center',
  },
  previewPage: {
    boxShadow: '0 10px 30px rgba(0,0,0,0.2)',
    margin: '0 auto',
  },
  extractedDataBox: {
    background: 'rgba(16,185,129,0.08)',
    border: '1px solid rgba(16,185,129,0.2)',
    borderRadius: 12,
    padding: 16,
    margin: '0 24px 16px 24px',
    maxHeight: 120,
    overflowY: 'auto',
    flexShrink: 0,
  },
  extractedDataTitle: {
    fontSize: 12,
    fontWeight: 600,
    color: '#10b981',
    marginBottom: 10,
  },
  extractedDataList: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: 12,
  },
  dataItem: {
    display: 'flex',
    alignItems: 'center',
    gap: 8,
    fontSize: 11,
  },
  dataKey: {
    background: 'rgba(56,189,248,0.15)',
    color: '#38bdf8',
    padding: '2px 8px',
    borderRadius: 12,
    fontFamily: 'monospace',
  },
  dataValue: {
    color: '#94a3b8',
  },
};



























// // pages/TemplateGallery.jsx
// import React, { useState, useEffect, useRef } from 'react';
// import { useNavigate } from 'react-router-dom';
// import html2canvas from 'html2canvas';
// import jsPDF from 'jspdf';
// import toast, { Toaster } from 'react-hot-toast';

// const API_URL = 'http://localhost:8000';

// // ─── Canonical placeholder list ───────────────────────────────────────────────
// const PLACEHOLDER_KEYS = [
//   '{{name}}', '{{title}}', '{{contact}}', '{{professional_summary}}',
//   '{{skills}}', '{{experience}}', '{{education}}', '{{projects}}',
//   '{{certifications}}', '{{languages}}',
// ];

// // Maps displayContent / content strings → canonical key
// const DISPLAY_TO_CANONICAL = {
//   'full name': '{{name}}',
//   'name': '{{name}}',
//   'professional title': '{{title}}',
//   'job title': '{{title}}',
//   'title': '{{title}}',
//   'contact information': '{{contact}}',
//   'contact info': '{{contact}}',
//   'contact': '{{contact}}',
//   'professional summary': '{{professional_summary}}',
//   'summary': '{{professional_summary}}',
//   'profile': '{{professional_summary}}',
//   'skills': '{{skills}}',
//   'technical skills': '{{skills}}',
//   'experience': '{{experience}}',
//   'work experience': '{{experience}}',
//   'education': '{{education}}',
//   'projects': '{{projects}}',
//   'certifications': '{{certifications}}',
//   'certificates': '{{certifications}}',
//   'languages': '{{languages}}',
// };

// /**
//  * Given an element's content or displayContent, return the canonical
//  * placeholder key like '{{name}}', or null.
//  */
// function resolveCanonical(content, displayContent) {
//   const check = (str) => {
//     if (!str) return null;
//     const s = str.trim();
//     // Direct match e.g. "{{name}}"
//     if (PLACEHOLDER_KEYS.includes(s)) return s;
//     // Lookup by lowercased label
//     return DISPLAY_TO_CANONICAL[s.toLowerCase()] || null;
//   };
//   return check(content) || check(displayContent) || null;
// }

// // ─── Helper to fill dummy content for preview card ───────────────────────────
// function fillDummyContent(content) {
//   if (!content) return '';
//   const mappings = {
//     '{{name}}': 'Full Name',
//     '{{title}}': 'Professional Title',
//     '{{contact}}': 'email@example.com | +1 234 567 8900',
//     '{{professional_summary}}': 'Professional Summary',
//     '{{skills}}': 'Skills',
//     '{{experience}}': 'Work Experience',
//     '{{education}}': 'Education',
//     '{{projects}}': 'Projects',
//     '{{certifications}}': 'Certifications',
//     '{{languages}}': 'Languages',
//   };
//   let result = content;
//   for (const [key, value] of Object.entries(mappings)) {
//     result = result.replace(new RegExp(key.replace(/[{}]/g, '\\$&'), 'g'), value);
//   }
//   return result;
// }

// // ─── Template Preview Modal ───────────────────────────────────────────────────
// function TemplatePreviewModal({ template, onClose, onUseTemplate }) {
//   const [activeP, setActiveP] = useState(0);
//   if (!template) return null;

//   const pages = template.pages && template.pages.length > 0
//     ? template.pages
//     : [template.elements || []];

//   const { canvasSize = { width: 794, height: 1123 }, background = {} } = template;
//   const scale = Math.min(550 / canvasSize.width, 650 / canvasSize.height);

//   return (
//     <div style={previewStyles.overlay} onClick={onClose}>
//       <div style={previewStyles.modal} onClick={e => e.stopPropagation()}>
//         <div style={previewStyles.modalHeader}>
//           <div>
//             <div style={previewStyles.modalTitle}>👁 {template.name}</div>
//             <div style={previewStyles.modalSubtitle}>
//               {pages.length} page{pages.length > 1 ? 's' : ''} · {template.placeholders?.length || 0} placeholders
//             </div>
//           </div>
//           <div style={previewStyles.modalActions}>
//             {pages.length > 1 && (
//               <div style={previewStyles.pageButtons}>
//                 {pages.map((_, i) => (
//                   <button key={i} onClick={() => setActiveP(i)} style={{
//                     ...previewStyles.pageBtn,
//                     background: activeP === i ? '#3b82f6' : '#334155'
//                   }}>P{i + 1}</button>
//                 ))}
//               </div>
//             )}
//             <button onClick={() => { onClose(); onUseTemplate(); }} style={previewStyles.useBtn}>🚀 Use Template</button>
//             <button onClick={onClose} style={previewStyles.closeBtn}>✕ Close</button>
//           </div>
//         </div>
//         <div style={previewStyles.previewContent}>
//           <div style={{
//             width: canvasSize.width * scale,
//             minHeight: canvasSize.height * scale,
//             background: background.image ? `url(${background.image}) center/cover` : (background.color || '#fff'),
//             position: 'relative',
//             boxShadow: '0 20px 60px rgba(0,0,0,0.3)',
//           }}>
//             {(pages[activeP] || [])
//               .filter(el => el.visible !== false)
//               .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//               .map(el => {
//                 const base = {
//                   position: 'absolute',
//                   left: el.x * scale,
//                   top: el.y * scale,
//                   width: el.width * scale,
//                   height: el.height * scale,
//                   transform: `rotate(${el.rotation || 0}deg)`,
//                   opacity: el.opacity ?? 1,
//                   zIndex: el.zIndex || 0,
//                   boxSizing: 'border-box',
//                 };
//                 if (el.type === 'text') {
//                   const filled = el.isPlaceholder ? fillDummyContent(el.content) : el.content;
//                   return (
//                     <div key={el.id} style={{
//                       ...base,
//                       fontFamily: el.fontFamily || 'Arial',
//                       fontSize: (el.fontSize || 12) * scale,
//                       fontWeight: el.fontWeight || '400',
//                       color: el.fontColor || '#1e293b',
//                       textAlign: el.textAlign || 'left',
//                       lineHeight: el.lineHeight || 1.5,
//                       whiteSpace: 'pre-wrap',
//                       wordBreak: 'break-word',
//                       overflow: 'hidden',
//                     }}>
//                       {filled}
//                     </div>
//                   );
//                 }
//                 if (el.type === 'shape') {
//                   const isTransparentFill = el.fillColor === 'transparent' || !el.fillColor;
//                   const hasStroke = el.strokeColor && el.strokeWidth > 0;
//                   if (isTransparentFill && hasStroke) {
//                     return <div key={el.id} style={{ ...base, backgroundColor: 'transparent', border: `${el.strokeWidth}px solid ${el.strokeColor}`, borderRadius: el.borderRadius || 0 }} />;
//                   }
//                   return <div key={el.id} style={{ ...base, backgroundColor: el.fillColor || '#3b82f6', borderRadius: el.borderRadius || 0 }} />;
//                 }
//                 if (el.type === 'line') return <div key={el.id} style={{ ...base, backgroundColor: el.strokeColor || '#cbd5e1' }} />;
//                 if (el.type === 'image' && el.imageSrc) return (
//                   <div key={el.id} style={{ ...base, overflow: 'hidden', borderRadius: el.borderRadius || 0 }}>
//                     <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                   </div>
//                 );
//                 return null;
//               })}
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }

// // ─── Resume Filler Modal ──────────────────────────────────────────────────────
// function ResumeFillerModal({ template, onClose, onComplete }) {
//   const [step, setStep] = useState('upload');
//   const [resumeFile, setResumeFile] = useState(null);
//   const [filledTemplate, setFilledTemplate] = useState(null);
//   const [extractedData, setExtractedData] = useState(null);
//   const [matchReport, setMatchReport] = useState([]);
//   const [error, setError] = useState(null);
//   const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);
//   const [activePreviewPage, setActivePreviewPage] = useState(0);
//   const previewRef = useRef(null);

//   /**
//    * CORE FIX: Fill template pages with extracted resume data.
//    * Works page-by-page to maintain structure, uses resolveCanonical
//    * for robust placeholder matching.
//    */
//   const fillPagesWithData = (pages, resumeData) => {
//     const dataMap = {
//       '{{name}}': resumeData.name || '',
//       '{{title}}': resumeData.title || '',
//       '{{contact}}': resumeData.contact || '',
//       '{{professional_summary}}': resumeData.professional_summary || '',
//       '{{skills}}': resumeData.skills || '',
//       '{{experience}}': resumeData.experience || '',
//       '{{education}}': resumeData.education || '',
//       '{{projects}}': resumeData.projects || '',
//       '{{certifications}}': resumeData.certifications || '',
//       '{{languages}}': resumeData.languages || '',
//     };

//     const report = [];
//     let totalPlaceholders = 0;
//     let filled = 0;

//     const filledPages = pages.map((pageElements) =>
//       pageElements.map((el) => {
//         if (!el.isPlaceholder) return el;

//         totalPlaceholders++;
//         const canonical = resolveCanonical(el.content, el.displayContent);
//         const value = canonical ? dataMap[canonical] : '';

//         if (canonical && value) {
//           filled++;
//           report.push({ placeholder: canonical, value: value.slice(0, 60), status: 'filled' });
//           return {
//             ...el,
//             content: value,
//             isPlaceholder: false,
//             backgroundColor: 'transparent',
//             borderWidth: 0,
//             borderStyle: 'none',
//             borderColor: 'transparent',
//             displayContent: undefined,
//           };
//         } else {
//           const label = el.displayContent || el.content || 'unknown';
//           report.push({ placeholder: label, value: '', status: canonical ? 'empty-data' : 'no-match' });
//           // Remove placeholder styling but keep element (so template layout is preserved)
//           return {
//             ...el,
//             isPlaceholder: false,
//             backgroundColor: 'transparent',
//             borderWidth: 0,
//             borderStyle: 'none',
//             borderColor: 'transparent',
//           };
//         }
//       })
//     );

//     console.log(`[FillReport] ${filled}/${totalPlaceholders} placeholders filled`);
//     report.forEach(r => console.log(`  ${r.status === 'filled' ? '✅' : '⚠️'} ${r.placeholder}: ${r.value || '(empty)'}`));

//     return { filledPages, report, filled, totalPlaceholders };
//   };

//   const handleExtractAndFill = async () => {
//     if (!resumeFile) {
//       toast.error('Please select a resume file');
//       return;
//     }

//     setStep('extracting');
//     setError(null);

//     try {
//       // ── Step 1: Extract resume data ─────────────────────────────────────
//       const formData = new FormData();
//       formData.append('resume', resumeFile);

//       toast.loading('Extracting resume data with AI...', { id: 'extract' });

//       const extractRes = await fetch(`${API_URL}/api/extract-resume-data`, {
//         method: 'POST',
//         body: formData,
//       });

//       if (!extractRes.ok) {
//         const errText = await extractRes.text();
//         throw new Error(`Extraction failed: ${errText}`);
//       }

//       const result = await extractRes.json();
//       const extracted = result.data;
//       setExtractedData(extracted);

//       console.log('[ResumeFiller] Extracted data:', extracted);
//       console.log('[ResumeFiller] Provider:', result.provider);

//       const nonEmpty = Object.entries(extracted).filter(([, v]) => v && String(v).trim()).length;
//       toast.success(`Resume data extracted! (${nonEmpty}/10 fields, via ${result.provider || 'AI'})`, { id: 'extract' });

//       // ── Step 2: Fill template pages locally (no second API call needed) ─
//       toast.loading('Filling template with your data...', { id: 'fill' });

//       const pages = template.pages && template.pages.length > 0
//         ? template.pages
//         : [template.elements || []];

//       const { filledPages, report, filled, totalPlaceholders } = fillPagesWithData(pages, extracted);
//       setMatchReport(report);

//       setFilledTemplate({
//         ...template,
//         pages: filledPages,
//       });

//       toast.success(
//         `Template filled! ${filled}/${totalPlaceholders} placeholders matched`,
//         { id: 'fill' }
//       );
//       setStep('preview');

//     } catch (err) {
//       console.error('[ResumeFiller] Error:', err);
//       setError(err.message);
//       setStep('upload');
//       toast.dismiss('extract');
//       toast.dismiss('fill');
//       toast.error('Failed: ' + err.message);
//     }
//   };

//   const downloadAsPDF = async () => {
//     if (!filledTemplate || !previewRef.current) return;
//     setIsGeneratingPDF(true);
//     toast.loading('Generating PDF...', { id: 'pdf-gen' });
//     try {
//       const pages = filledTemplate.pages;
//       const pdf = new jsPDF({ unit: 'px', format: 'a4', orientation: 'portrait' });
//       let isFirstPage = true;
//       for (let i = 0; i < pages.length; i++) {
//         const pageElement = previewRef.current.querySelector(`[data-page="${i}"]`);
//         if (!pageElement) continue;
//         const canvas = await html2canvas(pageElement, { scale: 3, useCORS: true, logging: false, backgroundColor: '#ffffff' });
//         const imgData = canvas.toDataURL('image/png');
//         const imgWidth = pdf.internal.pageSize.getWidth();
//         const imgHeight = (canvas.height * imgWidth) / canvas.width;
//         if (!isFirstPage) pdf.addPage();
//         pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight, undefined, 'FAST');
//         isFirstPage = false;
//       }
//       const fileName = `${(filledTemplate.name || 'resume').replace(/[^a-z0-9]/gi, '_')}_resume.pdf`;
//       pdf.save(fileName);
//       toast.success('PDF downloaded!', { id: 'pdf-gen' });
//       if (onComplete) onComplete(filledTemplate);
//     } catch (error) {
//       console.error('PDF error:', error);
//       toast.error('Failed to generate PDF', { id: 'pdf-gen' });
//     } finally {
//       setIsGeneratingPDF(false);
//     }
//   };

//   const downloadAsHTML = () => {
//     if (!filledTemplate) return;
//     const pages = filledTemplate.pages;
//     const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate;
//     let htmlContent = `<!DOCTYPE html><html><head><meta charset="UTF-8"><title>Resume</title>
//     <style>*{margin:0;padding:0;box-sizing:border-box;}body{background:#e2e8f0;padding:40px 20px;}
//     .page{width:${canvasSize.width}px;min-height:${canvasSize.height}px;background:${background.color||'#fff'};position:relative;margin:0 auto 20px;box-shadow:0 10px 40px rgba(0,0,0,0.2);}
//     @media print{body{background:white;padding:0;}.page{box-shadow:none;margin:0;page-break-after:always;}}</style></head><body>`;
//     pages.forEach((pageElements) => {
//       htmlContent += `<div class="page">`;
//       pageElements.forEach(el => {
//         if (el.visible === false) return;
//         let style = `position:absolute;left:${el.x}px;top:${el.y}px;width:${el.width}px;height:${el.height}px;transform:rotate(${el.rotation||0}deg);opacity:${el.opacity??1};z-index:${el.zIndex||0};box-sizing:border-box;`;
//         if (el.type === 'text') {
//           style += `font-family:${el.fontFamily||'Arial'};font-size:${el.fontSize||12}px;font-weight:${el.fontWeight||'400'};color:${el.fontColor||'#1e293b'};text-align:${el.textAlign||'left'};line-height:${el.lineHeight||1.5};white-space:pre-wrap;word-break:break-word;padding:${el.paddingTop||0}px ${el.paddingRight||0}px ${el.paddingBottom||0}px ${el.paddingLeft||0}px;`;
//           htmlContent += `<div style="${style}">${(el.content||'').replace(/\n/g,'<br/>')}</div>`;
//         } else if (el.type === 'shape') {
//           const isTransparentFill = el.fillColor === 'transparent' || !el.fillColor;
//           const hasStroke = el.strokeColor && el.strokeWidth > 0;
//           style += isTransparentFill && hasStroke
//             ? `background:transparent;border:${el.strokeWidth}px solid ${el.strokeColor};border-radius:${el.borderRadius||0}px;`
//             : `background:${el.fillColor||'#3b82f6'};border-radius:${el.borderRadius||0}px;`;
//           htmlContent += `<div style="${style}"></div>`;
//         } else if (el.type === 'line') {
//           htmlContent += `<div style="${style}background:${el.strokeColor||'#cbd5e1'};"></div>`;
//         } else if (el.type === 'image' && el.imageSrc) {
//           htmlContent += `<div style="${style}overflow:hidden;border-radius:${el.borderRadius||0}px;"><img src="${el.imageSrc}" style="width:100%;height:100%;object-fit:cover;"/></div>`;
//         }
//       });
//       htmlContent += `</div>`;
//     });
//     htmlContent += `</body></html>`;
//     const blob = new Blob([htmlContent], { type: 'text/html' });
//     const url = URL.createObjectURL(blob);
//     const a = document.createElement('a');
//     a.href = url;
//     a.download = `${(filledTemplate.name||'resume').replace(/[^a-z0-9]/gi,'_')}_resume.html`;
//     a.click();
//     URL.revokeObjectURL(url);
//     toast.success('HTML downloaded!');
//   };

//   const { canvasSize = { width: 794, height: 1123 }, background = {} } = filledTemplate || template;
//   const pages = filledTemplate?.pages || [];
//   const placeholders = template?.placeholders || [];

//   return (
//     <div style={fillerStyles.overlay} onClick={() => step === 'upload' && onClose()}>
//       <div style={fillerStyles.modal} onClick={e => e.stopPropagation()}>

//         {/* UPLOAD STEP */}
//         {step === 'upload' && (
//           <>
//             <div style={fillerStyles.modalHeader}>
//               <div>
//                 <div style={fillerStyles.modalTitle}>📄 Upload Your Resume</div>
//                 <div style={fillerStyles.modalSubtitle}>
//                   Fill <strong>{template.name}</strong> with your actual resume data using AI
//                 </div>
//               </div>
//               <button onClick={onClose} style={fillerStyles.iconBtn}>✕</button>
//             </div>
//             <div style={fillerStyles.modalBody}>
//               {placeholders.length > 0 && (
//                 <div style={fillerStyles.placeholdersBox}>
//                   <div style={fillerStyles.placeholdersTitle}>📌 Placeholders in this template:</div>
//                   <div style={fillerStyles.placeholdersList}>
//                     {placeholders.map((p, i) => (
//                       <span key={i} style={fillerStyles.placeholderTag}>{p}</span>
//                     ))}
//                   </div>
//                 </div>
//               )}
//               <label style={fillerStyles.uploadArea}>
//                 {resumeFile ? (
//                   <>
//                     <div style={{ fontSize: 40, marginBottom: 8 }}>✅</div>
//                     <div style={{ color: '#60a5fa', fontWeight: 600 }}>{resumeFile.name}</div>
//                     <div style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>Click to change</div>
//                   </>
//                 ) : (
//                   <>
//                     <div style={{ fontSize: 48, marginBottom: 12 }}>📁</div>
//                     <div style={{ color: '#60a5fa', fontWeight: 600, marginBottom: 4 }}>Choose Resume (PDF)</div>
//                     <div style={{ color: '#64748b', fontSize: 12 }}>AI will extract your data and match to template fields</div>
//                   </>
//                 )}
//                 <input type="file" accept=".pdf" hidden onChange={e => setResumeFile(e.target.files[0])} />
//               </label>
//               {error && <div style={fillerStyles.errorBox}>⚠️ {error}</div>}
//             </div>
//             <div style={fillerStyles.modalFooter}>
//               <button onClick={onClose} style={fillerStyles.cancelBtn}>Cancel</button>
//               <button
//                 onClick={handleExtractAndFill}
//                 disabled={!resumeFile}
//                 style={{ ...fillerStyles.primaryBtn, opacity: resumeFile ? 1 : 0.5, cursor: resumeFile ? 'pointer' : 'default' }}
//               >
//                 🤖 Extract & Fill Template
//               </button>
//             </div>
//           </>
//         )}

//         {/* EXTRACTING STEP */}
//         {step === 'extracting' && (
//           <>
//             <div style={fillerStyles.modalHeader}>
//               <div>
//                 <div style={fillerStyles.modalTitle}>⚙️ Processing Your Resume</div>
//                 <div style={fillerStyles.modalSubtitle}>AI is extracting and matching your data to template placeholders</div>
//               </div>
//             </div>
//             <div style={fillerStyles.modalBody}>
//               <div style={fillerStyles.processingContainer}>
//                 <div style={{ fontSize: 64, marginBottom: 24 }}>🤖</div>
//                 <h3 style={{ color: '#f1f5f9', marginBottom: 12 }}>Analyzing your resume...</h3>
//                 <div style={fillerStyles.processingSteps}>
//                   <div style={fillerStyles.step}>🔍 Extracting personal info, name, title</div>
//                   <div style={fillerStyles.step}>📝 Parsing experience, education, skills</div>
//                   <div style={fillerStyles.step}>🎯 Matching content to template placeholders</div>
//                   <div style={fillerStyles.step}>✨ Rendering your filled resume</div>
//                 </div>
//                 <div style={fillerStyles.progressBar}>
//                   <div style={fillerStyles.progressFill}></div>
//                 </div>
//               </div>
//             </div>
//           </>
//         )}

//         {/* PREVIEW STEP */}
//         {step === 'preview' && filledTemplate && (
//           <>
//             <div style={fillerStyles.modalHeader}>
//               <div>
//                 <div style={fillerStyles.modalTitle}>🎉 Your Resume is Ready!</div>
//                 <div style={fillerStyles.modalSubtitle}>
//                   {matchReport.filter(r => r.status === 'filled').length}/{matchReport.length} placeholders filled
//                 </div>
//               </div>
//               <button onClick={onClose} style={fillerStyles.iconBtn}>✕</button>
//             </div>

//             {pages.length > 1 && (
//               <div style={fillerStyles.thumbnailBar}>
//                 {pages.map((_, idx) => (
//                   <button key={idx} onClick={() => setActivePreviewPage(idx)}
//                     style={{ ...fillerStyles.thumbnailBtn, background: activePreviewPage === idx ? '#3b82f6' : '#334155' }}>
//                     Page {idx + 1}
//                   </button>
//                 ))}
//               </div>
//             )}

//             <div style={fillerStyles.previewScrollArea} ref={previewRef}>
//               {pages.map((pageElements, pageIndex) => (
//                 <div
//                   key={pageIndex}
//                   data-page={pageIndex}
//                   style={{
//                     ...fillerStyles.previewPage,
//                     display: activePreviewPage === pageIndex ? 'block' : 'none',
//                     width: canvasSize.width,
//                     minHeight: canvasSize.height,
//                     background: background.image ? `url(${background.image}) center/cover` : (background.color || '#fff'),
//                     position: 'relative',
//                   }}
//                 >
//                   {pageElements
//                     .filter(el => el.visible !== false)
//                     .sort((a, b) => (a.zIndex || 0) - (b.zIndex || 0))
//                     .map(el => {
//                       const baseStyle = {
//                         position: 'absolute', left: el.x, top: el.y,
//                         width: el.width, height: el.height,
//                         transform: `rotate(${el.rotation || 0}deg)`,
//                         opacity: el.opacity ?? 1, zIndex: el.zIndex || 0,
//                         boxSizing: 'border-box',
//                       };
//                       if (el.type === 'text') {
//                         return (
//                           <div key={el.id} style={{
//                             ...baseStyle,
//                             fontFamily: el.fontFamily || 'Arial',
//                             fontSize: el.fontSize || 12,
//                             fontWeight: el.fontWeight || '400',
//                             color: el.fontColor || '#1e293b',
//                             textAlign: el.textAlign || 'left',
//                             lineHeight: el.lineHeight || 1.5,
//                             backgroundColor: 'transparent',
//                             borderRadius: el.borderRadius || 0,
//                             whiteSpace: 'pre-wrap', wordBreak: 'break-word', overflow: 'hidden',
//                             padding: `${el.paddingTop||0}px ${el.paddingRight||0}px ${el.paddingBottom||0}px ${el.paddingLeft||0}px`,
//                           }}>
//                             {el.content}
//                           </div>
//                         );
//                       }
//                       if (el.type === 'shape') {
//                         const isTransparentFill = el.fillColor === 'transparent' || !el.fillColor;
//                         const hasStroke = el.strokeColor && el.strokeWidth > 0;
//                         return (
//                           <div key={el.id} style={{
//                             ...baseStyle,
//                             backgroundColor: isTransparentFill ? 'transparent' : (el.fillColor || '#3b82f6'),
//                             border: isTransparentFill && hasStroke ? `${el.strokeWidth}px ${el.borderStyle||'solid'} ${el.strokeColor}` : (el.strokeWidth ? `${el.strokeWidth}px solid ${el.strokeColor||'#000'}` : 'none'),
//                             borderRadius: el.borderRadius || 0,
//                           }} />
//                         );
//                       }
//                       if (el.type === 'line') return <div key={el.id} style={{ ...baseStyle, backgroundColor: el.strokeColor || '#cbd5e1' }} />;
//                       if (el.type === 'image' && el.imageSrc) return (
//                         <div key={el.id} style={{ ...baseStyle, overflow: 'hidden', borderRadius: el.borderRadius || 0 }}>
//                           <img src={el.imageSrc} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
//                         </div>
//                       );
//                       return null;
//                     })}
//                 </div>
//               ))}
//             </div>

//             {/* Match report */}
//             {matchReport.length > 0 && (
//               <div style={fillerStyles.extractedDataBox}>
//                 <div style={fillerStyles.extractedDataTitle}>
//                   ✅ Placeholder Fill Report ({matchReport.filter(r=>r.status==='filled').length}/{matchReport.length} matched):
//                 </div>
//                 <div style={fillerStyles.extractedDataList}>
//                   {matchReport.map((r, i) => (
//                     <div key={i} style={fillerStyles.dataItem}>
//                       <span style={{ ...fillerStyles.dataKey, background: r.status === 'filled' ? 'rgba(16,185,129,0.2)' : 'rgba(239,68,68,0.2)', color: r.status === 'filled' ? '#10b981' : '#f87171' }}>
//                         {r.status === 'filled' ? '✅' : '⚠️'} {r.placeholder}
//                       </span>
//                       <span style={fillerStyles.dataValue}>
//                         {r.value ? r.value + (r.value.length >= 60 ? '...' : '') : '(no data)'}
//                       </span>
//                     </div>
//                   ))}
//                 </div>
//               </div>
//             )}

//             <div style={fillerStyles.modalFooter}>
//               <button onClick={onClose} style={fillerStyles.cancelBtn}>Close</button>
//               <button onClick={downloadAsHTML} style={fillerStyles.secondaryBtn}>📄 HTML</button>
//               <button onClick={() => window.print()} style={fillerStyles.printBtn}>🖨️ Print</button>
//               <button onClick={downloadAsPDF} disabled={isGeneratingPDF}
//                 style={{ ...fillerStyles.pdfBtn, opacity: isGeneratingPDF ? 0.7 : 1 }}>
//                 {isGeneratingPDF ? '⏳ Generating...' : '📑 Download PDF'}
//               </button>
//             </div>
//           </>
//         )}

//         <style>{`
//           @media print {
//             body * { visibility: hidden; }
//             [data-page], [data-page] * { visibility: visible; }
//             [data-page] { position: absolute; top: 0; left: 0; width: 100%; page-break-after: always; }
//           }
//           @keyframes progress { 0%{width:0%} 50%{width:70%} 100%{width:100%} }
//         `}</style>
//       </div>
//     </div>
//   );
// }

// // ─── MAIN GALLERY COMPONENT ───────────────────────────────────────────────────
// export default function TemplateGallery() {
//   const navigate = useNavigate();
//   const [templates, setTemplates] = useState([]);
//   const [searchTerm, setSearchTerm] = useState('');
//   const [uploading, setUploading] = useState(false);
//   const [previewTemplate, setPreviewTemplate] = useState(null);
//   const [selectedTemplateForFill, setSelectedTemplateForFill] = useState(null);
//   const [filter, setFilter] = useState('all');

//   useEffect(() => { loadTemplates(); }, []);

//   const loadTemplates = () => {
//     try {
//       const saved = localStorage.getItem('tb_templates');
//       if (saved) setTemplates(JSON.parse(saved));
//     } catch (e) { console.error('Failed to load templates:', e); }
//   };

//   const handleUploadTemplate = async (file) => {
//     if (!file) return;
//     setUploading(true);
//     const fd = new FormData();
//     fd.append('file', file);
//     try {
//       const res = await fetch(`${API_URL}/api/upload`, { method: 'POST', body: fd });
//       if (res.ok) {
//         const data = await res.json();
//         sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
//         navigate('/builder?mode=uploaded');
//       } else {
//         const err = await res.text();
//         toast.error('Upload failed: ' + err);
//       }
//     } catch (e) {
//       toast.error('Upload failed: ' + e.message);
//     } finally {
//       setUploading(false);
//     }
//   };

//   const handleEditTemplate = (template, e) => {
//     e.stopPropagation();
//     navigate(`/builder?templateId=${template.id}`);
//   };

//   const handleDeleteTemplate = (id, e) => {
//     e.stopPropagation();
//     if (window.confirm('Delete this template?')) {
//       const updated = templates.filter(t => t.id !== id);
//       localStorage.setItem('tb_templates', JSON.stringify(updated));
//       setTemplates(updated);
//       toast.success('Template deleted');
//     }
//   };

//   const handleDuplicateTemplate = (template, e) => {
//     e.stopPropagation();
//     const dup = { ...template, id: Date.now().toString(), name: `${template.name} (Copy)`, createdAt: new Date().toISOString() };
//     const updated = [...templates, dup];
//     localStorage.setItem('tb_templates', JSON.stringify(updated));
//     setTemplates(updated);
//     toast.success('Template duplicated');
//   };

//   const handleUseTemplate = (template) => setSelectedTemplateForFill(template);

//   const filteredTemplates = templates.filter(t => {
//     const matchSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase());
//     const matchFilter = filter === 'all' ? true
//       : filter === 'with-placeholders' ? (t.placeholders?.length > 0)
//       : filter === 'multi-page' ? (t.pageCount > 1 || t.pages?.length > 1)
//       : true;
//     return matchSearch && matchFilter;
//   });

//   return (
//     <div style={styles.root}>
//       <Toaster position="top-right" />
//       {previewTemplate && (
//         <TemplatePreviewModal template={previewTemplate} onClose={() => setPreviewTemplate(null)}
//           onUseTemplate={() => handleUseTemplate(previewTemplate)} />
//       )}
//       {selectedTemplateForFill && (
//         <ResumeFillerModal template={selectedTemplateForFill} onClose={() => setSelectedTemplateForFill(null)}
//           onComplete={(filledTemplate) => console.log('Filled:', filledTemplate)} />
//       )}

//       <div style={styles.container}>
//         <div style={styles.header}>
//           <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
//             <span style={styles.logo} onClick={() => navigate('/')}>✦</span>
//             <div>
//               <h1 style={styles.title}>My Templates</h1>
//               <div style={styles.subtitle}>{templates.length} template{templates.length !== 1 ? 's' : ''} saved</div>
//             </div>
//           </div>
//           <div style={styles.headerActions}>
//             <label style={styles.uploadBtn}>
//               {uploading ? '⚙️ Processing...' : '📄 Upload Template'}
//               <input type="file" accept=".pdf,.png,.jpg,.jpeg" hidden onChange={e => handleUploadTemplate(e.target.files[0])} disabled={uploading} />
//             </label>
//             <button style={styles.newBtn} onClick={() => navigate('/builder?mode=new')}>✨ Create New</button>
//           </div>
//         </div>

//         <div style={styles.searchSection}>
//           <input type="text" placeholder="🔍 Search templates..." value={searchTerm}
//             onChange={e => setSearchTerm(e.target.value)} style={styles.searchInput} />
//           <div style={styles.filterButtons}>
//             {[['all','All Templates'],['with-placeholders','Has Placeholders'],['multi-page','Multi-Page']].map(([value, label]) => (
//               <button key={value} onClick={() => setFilter(value)} style={{
//                 ...styles.filterBtn,
//                 background: filter === value ? 'rgba(56,189,248,0.2)' : 'rgba(255,255,255,0.05)',
//                 borderColor: filter === value ? 'rgba(56,189,248,0.4)' : 'transparent',
//                 color: filter === value ? '#38bdf8' : '#94a3b8',
//               }}>{label}</button>
//             ))}
//           </div>
//         </div>

//         {templates.length === 0 ? (
//           <div style={styles.emptyState}>
//             <div style={styles.emptyIcon}>📁</div>
//             <h3 style={styles.emptyTitle}>No templates yet</h3>
//             <p style={styles.emptyText}>Upload a PDF template or create one from scratch</p>
//             <div style={styles.emptyActions}>
//               <label style={styles.emptyUploadBtn}>
//                 📄 Upload PDF Template
//                 <input type="file" accept=".pdf" hidden onChange={e => handleUploadTemplate(e.target.files[0])} />
//               </label>
//               <button style={styles.emptyCreateBtn} onClick={() => navigate('/builder?mode=new')}>✨ Create New Template</button>
//             </div>
//           </div>
//         ) : filteredTemplates.length === 0 ? (
//           <div style={styles.noResults}>No templates match your search.</div>
//         ) : (
//           <div style={styles.templateGrid}>
//             {filteredTemplates.map(template => {
//               const firstPageEls = (template.pages && template.pages.length > 0) ? (template.pages[0] || []) : (template.elements || []);
//               const hasPlaceholders = template.placeholders?.length > 0;
//               const isMultiPage = (template.pageCount > 1 || (template.pages?.length > 1));
//               return (
//                 <div key={template.id} style={styles.templateCard}>
//                   <div style={styles.cardPreview} onClick={() => setPreviewTemplate(template)}>
//                     <div style={styles.miniCanvas}>
//                       <div style={{ transform:'scale(0.22)', transformOrigin:'top left', width:794, position:'absolute', top:0, left:0 }}>
//                         <div style={{ width:794, background:template.background?.color||'#fff', position:'relative', minHeight:794 }}>
//                           {firstPageEls.slice(0,30).map(el => {
//                             if (el.type === 'text') return (
//                               <div key={el.id} style={{ position:'absolute', left:el.x, top:el.y, width:el.width, height:el.height, fontFamily:el.fontFamily||'Arial', fontSize:el.fontSize||12, color:el.fontColor||'#1e293b', backgroundColor:el.isPlaceholder?'rgba(56,189,248,0.1)':'transparent', border:el.isPlaceholder?'1px dashed #38bdf8':'none', whiteSpace:'pre-wrap', overflow:'hidden' }}>
//                                 {el.isPlaceholder ? (el.displayContent||'Placeholder') : (el.content||'').slice(0,20)}
//                               </div>
//                             );
//                             if (el.type === 'shape') return (
//                               <div key={el.id} style={{ position:'absolute', left:el.x, top:el.y, width:el.width, height:el.height, backgroundColor:el.fillColor==='transparent'?'#cbd5e1':(el.fillColor||'#3b82f6'), borderRadius:el.borderRadius||0 }} />
//                             );
//                             return null;
//                           })}
//                         </div>
//                       </div>
//                     </div>
//                     <div style={styles.previewOverlay}>
//                       <div style={styles.previewBadges}>
//                         {isMultiPage && <span style={styles.pageBadge}>📄 {template.pages?.length||template.pageCount} pages</span>}
//                         {hasPlaceholders && <span style={styles.placeholderBadge}>📌 {template.placeholders.length} fields</span>}
//                       </div>
//                     </div>
//                   </div>
//                   <div style={styles.cardInfo}>
//                     <h3 style={styles.templateName}>{template.name}</h3>
//                     <p style={styles.templateDate}>{new Date(template.createdAt).toLocaleDateString()}</p>
//                     {hasPlaceholders && (
//                       <div style={styles.placeholderTags}>
//                         {template.placeholders.slice(0,3).map((p,i) => <span key={i} style={styles.placeholderTagMini}>{p}</span>)}
//                         {template.placeholders.length > 3 && <span style={styles.moreTag}>+{template.placeholders.length-3}</span>}
//                       </div>
//                     )}
//                   </div>
//                   <div style={styles.cardActions}>
//                     <button style={styles.previewActionBtn} onClick={() => setPreviewTemplate(template)}>👁 Preview</button>
//                     {hasPlaceholders && <button style={styles.useActionBtn} onClick={() => handleUseTemplate(template)}>🚀 Use Template</button>}
//                     <button style={styles.editActionBtn} onClick={e => handleEditTemplate(template,e)}>✏️ Edit</button>
//                     <button style={styles.dupActionBtn} onClick={e => handleDuplicateTemplate(template,e)}>⧉</button>
//                     <button style={styles.deleteActionBtn} onClick={e => handleDeleteTemplate(template.id,e)}>🗑</button>
//                   </div>
//                 </div>
//               );
//             })}
//           </div>
//         )}
//       </div>
//     </div>
//   );
// }

// // ─── Styles ───────────────────────────────────────────────────────────────────
// const styles = {
//   root: { minHeight:'100vh', background:'linear-gradient(135deg,#0f172a 0%,#1e293b 100%)' },
//   container: { maxWidth:1300, margin:'0 auto', padding:'32px 24px' },
//   header: { display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:32, flexWrap:'wrap', gap:16 },
//   logo: { fontSize:36, cursor:'pointer', color:'#38bdf8' },
//   title: { fontSize:28, color:'#f1f5f9', margin:0 },
//   subtitle: { color:'#64748b', fontSize:13, marginTop:4 },
//   headerActions: { display:'flex', gap:12 },
//   uploadBtn: { padding:'10px 20px', background:'#8b5cf6', color:'#fff', border:'none', borderRadius:10, cursor:'pointer', fontSize:14, fontWeight:600 },
//   newBtn: { padding:'10px 20px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:10, cursor:'pointer', fontSize:14, fontWeight:600 },
//   searchSection: { display:'flex', gap:16, marginBottom:32, flexWrap:'wrap', alignItems:'center' },
//   searchInput: { flex:1, maxWidth:320, padding:'10px 16px', background:'rgba(255,255,255,0.06)', border:'1px solid rgba(255,255,255,0.1)', borderRadius:12, color:'#f1f5f9', fontSize:13, outline:'none' },
//   filterButtons: { display:'flex', gap:8 },
//   filterBtn: { padding:'8px 16px', borderRadius:20, border:'1px solid transparent', cursor:'pointer', fontSize:12, transition:'all 0.2s' },
//   emptyState: { textAlign:'center', padding:'80px 40px', background:'rgba(255,255,255,0.03)', borderRadius:24 },
//   emptyIcon: { fontSize:64, marginBottom:16 },
//   emptyTitle: { color:'#f1f5f9', fontSize:20, marginBottom:8 },
//   emptyText: { color:'#94a3b8', marginBottom:24 },
//   emptyActions: { display:'flex', gap:12, justifyContent:'center' },
//   emptyUploadBtn: { padding:'10px 24px', background:'#8b5cf6', color:'#fff', borderRadius:8, cursor:'pointer', fontWeight:600 },
//   emptyCreateBtn: { padding:'10px 24px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontWeight:600 },
//   noResults: { textAlign:'center', padding:60, color:'#64748b' },
//   templateGrid: { display:'grid', gridTemplateColumns:'repeat(auto-fill,minmax(320px,1fr))', gap:24 },
//   templateCard: { background:'rgba(255,255,255,0.05)', borderRadius:16, border:'1px solid rgba(255,255,255,0.08)', overflow:'hidden' },
//   cardPreview: { height:200, overflow:'hidden', position:'relative', background:'#fff', cursor:'pointer' },
//   miniCanvas: { position:'relative', width:'100%', height:'100%', overflow:'hidden' },
//   previewOverlay: { position:'absolute', inset:0, background:'linear-gradient(to top,rgba(0,0,0,0.6) 0%,transparent 50%)', display:'flex', alignItems:'flex-end', padding:12 },
//   previewBadges: { display:'flex', gap:6, flexWrap:'wrap' },
//   pageBadge: { background:'rgba(139,92,246,0.9)', color:'#fff', fontSize:10, padding:'3px 10px', borderRadius:12, fontWeight:600 },
//   placeholderBadge: { background:'rgba(56,189,248,0.9)', color:'#fff', fontSize:10, padding:'3px 10px', borderRadius:12, fontWeight:600 },
//   cardInfo: { padding:'14px 16px' },
//   templateName: { fontSize:15, color:'#f1f5f9', margin:'0 0 4px', fontWeight:600 },
//   templateDate: { fontSize:11, color:'#64748b', margin:0 },
//   placeholderTags: { display:'flex', flexWrap:'wrap', gap:4, marginTop:8 },
//   placeholderTagMini: { fontSize:9, background:'rgba(56,189,248,0.15)', color:'#7dd3fc', padding:'2px 8px', borderRadius:12, fontFamily:'monospace' },
//   moreTag: { fontSize:9, color:'#64748b', padding:'2px 6px' },
//   cardActions: { display:'flex', gap:6, padding:'10px 12px 14px', borderTop:'1px solid rgba(255,255,255,0.05)' },
//   previewActionBtn: { flex:2, padding:'7px', background:'rgba(99,102,241,0.2)', color:'#a5b4fc', border:'1px solid rgba(99,102,241,0.3)', borderRadius:8, cursor:'pointer', fontSize:11, fontWeight:600 },
//   useActionBtn: { flex:2, padding:'7px', background:'rgba(16,185,129,0.2)', color:'#6ee7b7', border:'1px solid rgba(16,185,129,0.3)', borderRadius:8, cursor:'pointer', fontSize:11, fontWeight:600 },
//   editActionBtn: { flex:1, padding:'7px', background:'rgba(59,130,246,0.2)', color:'#60a5fa', border:'1px solid rgba(59,130,246,0.3)', borderRadius:8, cursor:'pointer', fontSize:11 },
//   dupActionBtn: { flex:1, padding:'7px', background:'rgba(245,158,11,0.15)', color:'#fbbf24', border:'1px solid rgba(245,158,11,0.3)', borderRadius:8, cursor:'pointer', fontSize:11 },
//   deleteActionBtn: { flex:1, padding:'7px', background:'rgba(239,68,68,0.15)', color:'#f87171', border:'1px solid rgba(239,68,68,0.3)', borderRadius:8, cursor:'pointer', fontSize:11 },
// };

// const previewStyles = {
//   overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.88)', zIndex:99999, display:'flex', alignItems:'center', justifyContent:'center', padding:20 },
//   modal: { background:'#0f172a', borderRadius:20, border:'1px solid #1e3a5f', width:'92vw', maxWidth:950, maxHeight:'94vh', display:'flex', flexDirection:'column', overflow:'hidden', boxShadow:'0 40px 120px rgba(0,0,0,0.8)' },
//   modalHeader: { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'16px 24px', borderBottom:'1px solid #1e293b', flexWrap:'wrap', gap:12 },
//   modalTitle: { color:'#f1f5f9', fontWeight:700, fontSize:16 },
//   modalSubtitle: { color:'#64748b', fontSize:11, marginTop:2 },
//   modalActions: { display:'flex', gap:10, alignItems:'center' },
//   pageButtons: { display:'flex', gap:4 },
//   pageBtn: { padding:'4px 10px', borderRadius:6, border:'none', cursor:'pointer', fontSize:12, color:'#fff' },
//   useBtn: { padding:'8px 18px', background:'#10b981', color:'#fff', border:'none', borderRadius:8, cursor:'pointer', fontWeight:700, fontSize:13 },
//   closeBtn: { padding:'8px 14px', background:'#334155', color:'#f1f5f9', border:'none', borderRadius:8, cursor:'pointer', fontSize:12 },
//   previewContent: { flex:1, overflowY:'auto', background:'#e2e8f0', padding:'40px 24px', display:'flex', justifyContent:'center' },
// };

// const fillerStyles = {
//   overlay: { position:'fixed', inset:0, background:'rgba(0,0,0,0.85)', zIndex:99998, display:'flex', alignItems:'center', justifyContent:'center', padding:20 },
//   modal: { background:'#1e293b', borderRadius:20, border:'1px solid #334155', width:'90vw', maxWidth:1100, maxHeight:'94vh', display:'flex', flexDirection:'column', overflow:'hidden', boxShadow:'0 40px 80px rgba(0,0,0,0.6)' },
//   modalHeader: { display:'flex', alignItems:'center', justifyContent:'space-between', padding:'20px 24px', borderBottom:'1px solid #334155', flexShrink:0 },
//   modalTitle: { color:'#f1f5f9', fontSize:18, fontWeight:700 },
//   modalSubtitle: { color:'#94a3b8', fontSize:13, marginTop:4 },
//   modalBody: { flex:1, overflowY:'auto', padding:24 },
//   modalFooter: { display:'flex', gap:12, justifyContent:'flex-end', padding:'16px 24px', borderTop:'1px solid #334155', flexShrink:0 },
//   iconBtn: { background:'none', border:'none', color:'#94a3b8', fontSize:20, cursor:'pointer', padding:4 },
//   placeholdersBox: { background:'rgba(56,189,248,0.08)', border:'1px solid rgba(56,189,248,0.2)', borderRadius:12, padding:16, marginBottom:24 },
//   placeholdersTitle: { fontSize:12, fontWeight:600, color:'#38bdf8', marginBottom:10 },
//   placeholdersList: { display:'flex', flexWrap:'wrap', gap:8 },
//   placeholderTag: { fontSize:11, background:'rgba(56,189,248,0.15)', color:'#7dd3fc', padding:'4px 12px', borderRadius:16, fontFamily:'monospace' },
//   uploadArea: { display:'block', padding:'32px', background:'rgba(59,130,246,0.08)', border:'2px dashed rgba(59,130,246,0.3)', borderRadius:16, textAlign:'center', cursor:'pointer', marginBottom:20 },
//   errorBox: { padding:12, background:'rgba(239,68,68,0.1)', border:'1px solid rgba(239,68,68,0.3)', borderRadius:8, color:'#fca5a5', fontSize:13, marginBottom:16 },
//   cancelBtn: { padding:'10px 20px', background:'transparent', border:'1px solid #334155', borderRadius:10, color:'#64748b', cursor:'pointer', fontSize:13 },
//   primaryBtn: { padding:'10px 24px', background:'#3b82f6', color:'#fff', border:'none', borderRadius:10, cursor:'pointer', fontSize:14, fontWeight:600 },
//   secondaryBtn: { padding:'10px 20px', background:'#8b5cf6', color:'#fff', border:'none', borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:600 },
//   printBtn: { padding:'10px 20px', background:'#f59e0b', color:'#fff', border:'none', borderRadius:10, cursor:'pointer', fontSize:13, fontWeight:600 },
//   pdfBtn: { padding:'10px 24px', background:'#10b981', color:'#fff', border:'none', borderRadius:10, cursor:'pointer', fontSize:14, fontWeight:700 },
//   processingContainer: { textAlign:'center', padding:'40px 20px' },
//   processingSteps: { margin:'24px 0', textAlign:'left', display:'inline-block' },
//   step: { color:'#94a3b8', fontSize:14, marginBottom:12, paddingLeft:8 },
//   progressBar: { height:4, background:'#334155', borderRadius:4, overflow:'hidden', marginTop:24 },
//   progressFill: { height:'100%', background:'linear-gradient(90deg,#3b82f6,#8b5cf6)', animation:'progress 2s ease infinite', borderRadius:4 },
//   thumbnailBar: { display:'flex', gap:8, padding:'12px 24px', background:'#0f172a', borderBottom:'1px solid #334155', flexShrink:0 },
//   thumbnailBtn: { padding:'6px 16px', borderRadius:8, border:'none', color:'#fff', cursor:'pointer', fontSize:12, fontWeight:500 },
//   previewScrollArea: { flex:1, overflowY:'auto', background:'#e2e8f0', padding:'24px', display:'flex', justifyContent:'center' },
//   previewPage: { boxShadow:'0 10px 30px rgba(0,0,0,0.2)', margin:'0 auto' },
//   extractedDataBox: { background:'rgba(16,185,129,0.08)', border:'1px solid rgba(16,185,129,0.2)', borderRadius:12, padding:16, margin:'0 24px 16px 24px', maxHeight:150, overflowY:'auto', flexShrink:0 },
//   extractedDataTitle: { fontSize:12, fontWeight:600, color:'#10b981', marginBottom:10 },
//   extractedDataList: { display:'flex', flexWrap:'wrap', gap:10 },
//   dataItem: { display:'flex', alignItems:'center', gap:8, fontSize:11, width:'100%' },
//   dataKey: { padding:'2px 8px', borderRadius:12, fontFamily:'monospace', fontWeight:600, whiteSpace:'nowrap' },
//   dataValue: { color:'#94a3b8', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap', flex:1 },
// };