// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import '../styles/landing.css';

// export default function LandingPage() {
//   const navigate = useNavigate();
//   const [uploading, setUploading] = useState(false);
//   const [error, setError] = useState(null);

//   const handleCreateNew = () => {
//     navigate('/builder/new');
//   };

//   const handleUploadTemplate = async (event) => {
//     const file = event.target.files[0];
//     if (!file) return;

//     // Check file type
//     const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
//     if (!validTypes.includes(file.type)) {
//       setError('Please upload PDF, PNG, or JPG file');
//       return;
//     }

//     setUploading(true);
//     setError(null);

//     const formData = new FormData();
//     formData.append('resume', file);

//     try {
//       const response = await fetch('http://localhost:8000/api/extract-template', {
//         method: 'POST',
//         body: formData,
//       });

//       if (!response.ok) {
//         throw new Error('Failed to extract template');
//       }

//       const data = await response.json();
      
//       // Store extracted template data in sessionStorage
//       sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
//       navigate('/builder/uploaded');
      
//     } catch (err) {
//       setError(err.message);
//       setUploading(false);
//     }
//   };

//   return (
//     <div className="landing-container">
//       <div className="landing-content">
//         <div className="landing-header">
//           <h1>Resume Builder</h1>
//           <p>Create professional resumes with ease</p>
//         </div>

//         <div className="options-grid">
//           {/* Create New Option */}
//           <div className="option-card" onClick={handleCreateNew}>
//             <div className="option-icon">✨</div>
//             <h3>Create New Template</h3>
//             <p>Design your resume from scratch using our drag-and-drop builder</p>
//             <ul className="feature-list">
//               <li>✓ Drag & drop components</li>
//               <li>✓ Custom colors & fonts</li>
//               <li>✓ Real-time preview</li>
//               <li>✓ Save as template</li>
//             </ul>
//             <button className="option-btn primary">Start Fresh</button>
//           </div>

//           {/* Upload Template Option */}
//           <div className="option-card">
//             <div className="option-icon">📄</div>
//             <h3>Upload Current Template</h3>
//             <p>Upload your existing resume to extract and edit the design</p>
//             <ul className="feature-list">
//               <li>✓ Extract layout & styling</li>
//               <li>✓ Preserve design elements</li>
//               <li>✓ Edit and customize</li>
//               <li>✓ Add data placeholders</li>
//             </ul>
            
//             <label className="upload-btn">
//               {uploading ? 'Processing...' : 'Upload Resume'}
//               <input
//                 type="file"
//                 accept=".pdf,.png,.jpg,.jpeg"
//                 onChange={handleUploadTemplate}
//                 disabled={uploading}
//                 style={{ display: 'none' }}
//               />
//             </label>
            
//             {error && <div className="error-message">{error}</div>}
//           </div>
//         </div>

//         <div className="recent-templates">
//           <h3>Recently Used Templates</h3>
//           <div className="recent-grid">
//             {/* This would be populated from localStorage/backend */}
//             <div className="recent-item">
//               <div className="recent-thumb">📄</div>
//               <span>Modern Professional</span>
//             </div>
//             <div className="recent-item">
//               <div className="recent-thumb">🎨</div>
//               <span>Creative Designer</span>
//             </div>
//             <div className="recent-item">
//               <div className="recent-thumb">💼</div>
//               <span>Executive Dark</span>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }



// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
// import '../styles/landing.css';

// export default function LandingPage() {
//   const navigate = useNavigate();
//   const [uploading, setUploading] = useState(false);
//   const [error, setError] = useState(null);

//   const handleCreateNew = () => {
//     navigate('/builder/new');
//   };

//   const handleUploadTemplate = async (event) => {
//     const file = event.target.files[0];
//     if (!file) return;

//     // Check file type
//     const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
//     if (!validTypes.includes(file.type)) {
//       setError('Please upload PDF, PNG, or JPG file');
//       return;
//     }

//     setUploading(true);
//     setError(null);

//     const formData = new FormData();
//     formData.append('file', file);

//     try {
//       const response = await fetch('http://localhost:8000/api/extract-template', {
//         method: 'POST',
//         body: formData,
//       });

//       if (!response.ok) {
//         const errorData = await response.json();
//         throw new Error(errorData.detail || 'Failed to extract template');
//       }

//       const data = await response.json();
      
//       // Store extracted template data in sessionStorage
//       sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
//       navigate('/builder/uploaded');
      
//     } catch (err) {
//       setError(err.message);
//       setUploading(false);
//     }
//   };

//   return (
//     <div className="landing-container">
//       <div className="landing-content">
//         <div className="landing-header">
//           <h1>Resume Builder</h1>
//           <p>Create professional resumes with ease</p>
//         </div>

//         <div className="options-grid">
//           {/* Create New Option */}
//           <div className="option-card" onClick={handleCreateNew}>
//             <div className="option-icon">✨</div>
//             <h3>Create New Template</h3>
//             <p>Design your resume from scratch using our drag-and-drop builder</p>
//             <ul className="feature-list">
//               <li>✓ Drag & drop components</li>
//               <li>✓ Custom colors & fonts</li>
//               <li>✓ Real-time preview</li>
//               <li>✓ Save as template</li>
//             </ul>
//             <button className="option-btn primary">Start Fresh</button>
//           </div>

//           {/* Upload Template Option */}
//           <div className="option-card">
//             <div className="option-icon">📄</div>
//             <h3>Upload Current Resume</h3>
//             <p>Upload your existing resume to extract and edit the design</p>
//             <ul className="feature-list">
//               <li>✓ Extract layout & styling</li>
//               <li>✓ Preserve design elements</li>
//               <li>✓ Edit and customize</li>
//               <li>✓ Add data placeholders</li>
//             </ul>
            
//             <label className="upload-btn">
//               {uploading ? 'Processing...' : 'Upload Resume'}
//               <input
//                 type="file"
//                 accept=".pdf,.png,.jpg,.jpeg"
//                 onChange={handleUploadTemplate}
//                 disabled={uploading}
//                 style={{ display: 'none' }}
//               />
//             </label>
            
//             {error && <div className="error-message">{error}</div>}
//           </div>
//         </div>

//         <div className="recent-templates">
//           <h3>How It Works</h3>
//           <div className="steps-grid">
//             <div className="step-item">
//               <div className="step-number">1</div>
//               <h4>Create or Upload</h4>
//               <p>Start fresh or upload your existing resume</p>
//             </div>
//             <div className="step-item">
//               <div className="step-number">2</div>
//               <h4>Design Your Template</h4>
//               <p>Drag & drop elements, customize colors and fonts</p>
//             </div>
//             <div className="step-item">
//               <div className="step-number">3</div>
//               <h4>Save & Generate</h4>
//               <p>Save as template and generate multiple resumes</p>
//             </div>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }









// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';

// const API_URL = 'http://localhost:8000';

// export default function LandingPage() {
//   const navigate = useNavigate();
//   const [uploading, setUploading] = useState(false);
//   const [progress, setProgress] = useState('');
//   const [error, setError] = useState(null);

//   const handleUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const validTypes = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
//     if (!validTypes.includes(file.type)) {
//       setError('Please upload a PDF or image file (PNG, JPG, WEBP)');
//       return;
//     }

//     setUploading(true);
//     setError(null);
//     setProgress('Uploading file…');

//     try {
//       const formData = new FormData();
//       formData.append('file', file);

//       setProgress('Extracting layout, colors and text…');

//       const res = await fetch(`${API_URL}/api/extract-template`, {
//         method: 'POST',
//         body: formData,
//       });

//       if (!res.ok) {
//         const err = await res.json().catch(() => ({}));
//         throw new Error(err.detail || `Server error ${res.status}`);
//       }

//       const data = await res.json();

//       // Enforce: never store background image
//       data.background = { color: data.background?.color || '#ffffff', image: null, showOriginal: false };

//       setProgress(`✅ ${data.message || `Extracted ${data.elementCount} elements`}`);

//       sessionStorage.setItem('extractedTemplate', JSON.stringify(data));

//       setTimeout(() => navigate('/builder/uploaded'), 800);
//     } catch (err) {
//       setError(err.message);
//       setUploading(false);
//       setProgress('');
//     }
//   };

//   return (
//     <div style={{ minHeight: '100vh', background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'system-ui, sans-serif', padding: 24 }}>
//       <div style={{ width: '100%', maxWidth: 900 }}>

//         {/* Header */}
//         <div style={{ textAlign: 'center', marginBottom: 48 }}>
//           <div style={{ fontSize: 48, marginBottom: 12 }}>✦</div>
//           <h1 style={{ color: '#f8fafc', fontSize: 36, fontWeight: 800, margin: '0 0 8px' }}>Resume Builder</h1>
//           <p style={{ color: '#94a3b8', fontSize: 16 }}>Create professional resumes — upload yours or start from scratch</p>
//         </div>

//         {/* Cards */}
//         <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 48 }}>

//           {/* Start Fresh */}
//           <div onClick={() => navigate('/builder/new')}
//             style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 32, cursor: 'pointer', transition: 'all 0.2s' }}
//             onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.08)'}
//             onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.05)'}>
//             <div style={{ fontSize: 40, marginBottom: 16 }}>✨</div>
//             <h3 style={{ color: '#f8fafc', fontSize: 20, fontWeight: 700, margin: '0 0 8px' }}>Start Fresh</h3>
//             <p style={{ color: '#94a3b8', fontSize: 14, margin: '0 0 20px', lineHeight: 1.6 }}>Design a resume from scratch with drag & drop components</p>
//             <ul style={{ color: '#64748b', fontSize: 13, margin: 0, padding: '0 0 0 16px', lineHeight: 1.8 }}>
//               <li>Drag & drop elements</li>
//               <li>Full typography control</li>
//               <li>Custom colors & shapes</li>
//               <li>Export PDF / HTML</li>
//             </ul>
//             <button style={{ marginTop: 24, padding: '10px 24px', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: 'pointer', width: '100%' }}>
//               Open Builder →
//             </button>
//           </div>

//           {/* Upload */}
//           <div style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 16, padding: 32 }}>
//             <div style={{ fontSize: 40, marginBottom: 16 }}>📄</div>
//             <h3 style={{ color: '#f8fafc', fontSize: 20, fontWeight: 700, margin: '0 0 8px' }}>Upload Your Resume</h3>
//             <p style={{ color: '#94a3b8', fontSize: 14, margin: '0 0 20px', lineHeight: 1.6 }}>Upload a PDF or image — we reconstruct it as fully editable elements</p>
//             <ul style={{ color: '#64748b', fontSize: 13, margin: 0, padding: '0 0 0 16px', lineHeight: 1.8 }}>
//               <li>Extracts exact text & positions</li>
//               <li>Captures colors & fonts</li>
//               <li>Every element is editable</li>
//               <li>No locked background image</li>
//             </ul>

//             <label style={{
//               display: 'block', marginTop: 24, padding: '10px 24px',
//               background: uploading ? '#334155' : '#10b981',
//               color: '#fff', border: 'none', borderRadius: 8,
//               fontSize: 14, fontWeight: 600, cursor: uploading ? 'default' : 'pointer',
//               textAlign: 'center', transition: 'background 0.2s',
//             }}>
//               {uploading ? progress || 'Processing…' : '⬆ Upload Resume (PDF / Image)'}
//               <input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp" onChange={handleUpload} disabled={uploading} style={{ display: 'none' }} />
//             </label>

//             {error && (
//               <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(239,68,68,0.15)', border: '1px solid rgba(239,68,68,0.3)', borderRadius: 8, color: '#fca5a5', fontSize: 13 }}>
//                 ⚠ {error}
//               </div>
//             )}

//             {uploading && (
//               <div style={{ marginTop: 12, padding: '10px 14px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 8, color: '#6ee7b7', fontSize: 13 }}>
//                 {progress}
//               </div>
//             )}
//           </div>
//         </div>

//         {/* How it works */}
//         <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 16 }}>
//           {[
//             ['1', 'Upload or Create', 'Upload your existing resume PDF or start with a blank canvas'],
//             ['2', 'Edit Everything', 'Drag, resize, recolor, retype — every element is independently editable'],
//             ['3', 'Export', 'Download as PDF, HTML, or save as reusable template'],
//           ].map(([num, title, desc]) => (
//             <div key={num} style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)', borderRadius: 12, padding: 20, textAlign: 'center' }}>
//               <div style={{ width: 36, height: 36, background: '#1d4ed8', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 12px', color: '#fff', fontWeight: 800, fontSize: 16 }}>{num}</div>
//               <h4 style={{ color: '#e2e8f0', margin: '0 0 6px', fontSize: 14, fontWeight: 700 }}>{title}</h4>
//               <p style={{ color: '#64748b', margin: 0, fontSize: 12, lineHeight: 1.6 }}>{desc}</p>
//             </div>
//           ))}
//         </div>
//       </div>
//     </div>
//   );
// }


// import React, { useState } from 'react';
// import { useNavigate } from 'react-router-dom';

// const API_URL = 'http://localhost:8000';

// export default function LandingPage() {
//   const navigate = useNavigate();
//   const [uploading, setUploading] = useState(false);
//   const [error, setError] = useState(null);

//   const handleUpload = async (e) => {
//     const file = e.target.files[0];
//     if (!file) return;

//     const valid = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
//     if (!valid.includes(file.type)) {
//       setError('Please upload PDF or image file');
//       return;
//     }

//     setUploading(true);
//     setError(null);

//     try {
//       const formData = new FormData();
//       formData.append('file', file);

//       const res = await fetch(`${API_URL}/api/upload`, {
//         method: 'POST',
//         body: formData,
//       });

//       if (!res.ok) throw new Error('Upload failed');

//       const data = await res.json();
//       sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
//       navigate('/builder/uploaded');
//     } catch (err) {
//       setError(err.message);
//       setUploading(false);
//     }
//   };

//   const handleSampleTemplate = async () => {
//     try {
//       const res = await fetch(`${API_URL}/api/sample-template`);
//       const data = await res.json();
//       sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
//       navigate('/builder/uploaded');
//     } catch (err) {
//       setError('Failed to load sample');
//     }
//   };

//   return (
//     <div style={styles.root}>
//       <div style={styles.container}>
//         {/* Header */}
//         <div style={styles.header}>
//           <div style={styles.logo}>✦</div>
//           <h1 style={styles.title}>Resume<span style={{ color: '#38bdf8' }}>AI</span> Builder</h1>
//           <p style={styles.subtitle}>Upload any resume - AI extracts design with smart placeholders</p>
//         </div>

//         {/* Three options */}
//         <div style={styles.grid}>
//           {/* Option 1: Upload */}
//           <div style={styles.card}>
//             <div style={styles.cardIcon}>📄</div>
//             <h3 style={styles.cardTitle}>Upload Resume/Template</h3>
//             <p style={styles.cardDesc}>Upload any PDF or image - we extract exact design with smart placeholders</p>
//             <label style={styles.uploadBtn}>
//               {uploading ? 'Processing...' : '📁 Upload File'}
//               <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleUpload} disabled={uploading} hidden />
//             </label>
//             {error && <div style={styles.error}>{error}</div>}
//           </div>

//           {/* Option 2: Create New */}
//           <div style={styles.card} onClick={() => navigate('/builder/new')}>
//             <div style={styles.cardIcon}>✨</div>
//             <h3 style={styles.cardTitle}>Create New Template</h3>
//             <p style={styles.cardDesc}>Start from scratch with blank canvas - drag & drop elements</p>
//             <div style={styles.pill}>Start Fresh →</div>
//           </div>

//           {/* Option 3: My Templates Gallery */}
//           <div style={styles.card} onClick={() => navigate('/templates')}>
//             <div style={styles.cardIcon}>🎨</div>
//             <h3 style={styles.cardTitle}>My Templates</h3>
//             <p style={styles.cardDesc}>Browse, edit, or use your saved templates</p>
//             <div style={styles.pill}>View Gallery →</div>
//           </div>
//         </div>

//         {/* Sample Template Option */}
//         <div style={styles.sampleSection}>
//           <button style={styles.sampleBtn} onClick={handleSampleTemplate}>
//             🎯 Or try with Sample Template
//           </button>
//         </div>
//       </div>
//     </div>
//   );
// }

// const styles = {
//   root: {
//     minHeight: '100vh',
//     background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
//     display: 'flex',
//     alignItems: 'center',
//     justifyContent: 'center',
//     padding: 24,
//   },
//   container: {
//     maxWidth: 1100,
//     width: '100%',
//   },
//   header: {
//     textAlign: 'center',
//     marginBottom: 48,
//   },
//   logo: {
//     fontSize: 48,
//     color: '#38bdf8',
//     marginBottom: 16,
//   },
//   title: {
//     fontSize: 42,
//     fontWeight: 800,
//     color: '#f1f5f9',
//     margin: '0 0 12px',
//   },
//   subtitle: {
//     fontSize: 16,
//     color: '#94a3b8',
//   },
//   grid: {
//     display: 'grid',
//     gridTemplateColumns: 'repeat(3, 1fr)',
//     gap: 24,
//     marginBottom: 32,
//   },
//   card: {
//     background: 'rgba(255,255,255,0.05)',
//     border: '1px solid rgba(255,255,255,0.1)',
//     borderRadius: 20,
//     padding: 28,
//     cursor: 'pointer',
//     transition: 'all 0.2s',
//   },
//   cardIcon: {
//     fontSize: 48,
//     marginBottom: 16,
//   },
//   cardTitle: {
//     fontSize: 20,
//     fontWeight: 700,
//     color: '#f1f5f9',
//     margin: '0 0 8px',
//   },
//   cardDesc: {
//     fontSize: 13,
//     color: '#94a3b8',
//     lineHeight: 1.5,
//     marginBottom: 20,
//   },
//   uploadBtn: {
//     display: 'inline-block',
//     padding: '10px 20px',
//     background: '#10b981',
//     color: '#fff',
//     borderRadius: 10,
//     fontSize: 13,
//     fontWeight: 600,
//     cursor: 'pointer',
//     textAlign: 'center',
//   },
//   pill: {
//     display: 'inline-block',
//     padding: '8px 16px',
//     background: 'rgba(56,189,248,0.2)',
//     color: '#38bdf8',
//     borderRadius: 20,
//     fontSize: 12,
//     fontWeight: 500,
//   },
//   error: {
//     marginTop: 12,
//     padding: 8,
//     background: 'rgba(239,68,68,0.15)',
//     borderRadius: 8,
//     color: '#fca5a5',
//     fontSize: 12,
//   },
//   sampleSection: {
//     textAlign: 'center',
//     marginTop: 16,
//   },
//   sampleBtn: {
//     padding: '12px 24px',
//     background: 'rgba(139,92,246,0.2)',
//     color: '#c4b5fd',
//     border: '1px solid rgba(139,92,246,0.3)',
//     borderRadius: 12,
//     cursor: 'pointer',
//     fontSize: 14,
//   },
// };










import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:8000';

export default function LandingPage() {
  const navigate = useNavigate();
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState(null);

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const valid = ['application/pdf', 'image/png', 'image/jpeg', 'image/jpg'];
    if (!valid.includes(file.type)) {
      setError('Please upload PDF or image file');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      const res = await fetch(`${API_URL}/api/upload`, {
        method: 'POST',
        body: formData,
      });

      if (!res.ok) throw new Error('Upload failed');

      const data = await res.json();
      
      console.log('[Upload] Received data:', {
        elementsCount: data.elements?.length,
        placeholders: data.placeholders,
        elementsWithPlaceholders: data.elements?.filter(el => el.isPlaceholder)?.length
      });
      
      sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
      // Use query parameter instead of path parameter
      navigate('/builder?mode=uploaded');
    } catch (err) {
      setError(err.message);
      setUploading(false);
    }
  };

  const handleSampleTemplate = async () => {
    try {
      const res = await fetch(`${API_URL}/api/sample-template`);
      const data = await res.json();
      sessionStorage.setItem('extractedTemplate', JSON.stringify(data));
      navigate('/builder?mode=uploaded');
    } catch (err) {
      setError('Failed to load sample');
    }
  };

  return (
    <div style={styles.root}>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.logo}>✦</div>
          <h1 style={styles.title}>Resume<span style={{ color: '#38bdf8' }}>AI</span> Builder</h1>
          <p style={styles.subtitle}>Upload any resume - AI extracts design with smart placeholders</p>
        </div>

        {/* Three options */}
        <div style={styles.grid}>
          {/* Option 1: Upload */}
          <div style={styles.card}>
            <div style={styles.cardIcon}>📄</div>
            <h3 style={styles.cardTitle}>Upload Resume/Template</h3>
            <p style={styles.cardDesc}>Upload any PDF or image - we extract exact design with smart placeholders</p>
            <label style={styles.uploadBtn}>
              {uploading ? 'Processing...' : '📁 Upload File'}
              <input type="file" accept=".pdf,.png,.jpg,.jpeg" onChange={handleUpload} disabled={uploading} hidden />
            </label>
            {error && <div style={styles.error}>{error}</div>}
          </div>

          {/* Option 2: Create New */}
          <div style={styles.card} onClick={() => navigate('/builder?mode=new')}>
            <div style={styles.cardIcon}>✨</div>
            <h3 style={styles.cardTitle}>Create New Template</h3>
            <p style={styles.cardDesc}>Start from scratch with blank canvas - drag & drop elements</p>
            <div style={styles.pill}>Start Fresh →</div>
          </div>

          {/* Option 3: My Templates Gallery */}
          <div style={styles.card} onClick={() => navigate('/templates')}>
            <div style={styles.cardIcon}>🎨</div>
            <h3 style={styles.cardTitle}>My Templates</h3>
            <p style={styles.cardDesc}>Browse, edit, or use your saved templates</p>
            <div style={styles.pill}>View Gallery →</div>
          </div>
        </div>

        {/* Sample Template Option */}
        <div style={styles.sampleSection}>
          <button style={styles.sampleBtn} onClick={handleSampleTemplate}>
            🎯 Or try with Sample Template
          </button>
        </div>
      </div>
    </div>
  );
}

const styles = {
  root: {
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  container: {
    maxWidth: 1100,
    width: '100%',
  },
  header: {
    textAlign: 'center',
    marginBottom: 48,
  },
  logo: {
    fontSize: 48,
    color: '#38bdf8',
    marginBottom: 16,
  },
  title: {
    fontSize: 42,
    fontWeight: 800,
    color: '#f1f5f9',
    margin: '0 0 12px',
  },
  subtitle: {
    fontSize: 16,
    color: '#94a3b8',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: 24,
    marginBottom: 32,
  },
  card: {
    background: 'rgba(255,255,255,0.05)',
    border: '1px solid rgba(255,255,255,0.1)',
    borderRadius: 20,
    padding: 28,
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  cardIcon: {
    fontSize: 48,
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 700,
    color: '#f1f5f9',
    margin: '0 0 8px',
  },
  cardDesc: {
    fontSize: 13,
    color: '#94a3b8',
    lineHeight: 1.5,
    marginBottom: 20,
  },
  uploadBtn: {
    display: 'inline-block',
    padding: '10px 20px',
    background: '#10b981',
    color: '#fff',
    borderRadius: 10,
    fontSize: 13,
    fontWeight: 600,
    cursor: 'pointer',
    textAlign: 'center',
  },
  pill: {
    display: 'inline-block',
    padding: '8px 16px',
    background: 'rgba(56,189,248,0.2)',
    color: '#38bdf8',
    borderRadius: 20,
    fontSize: 12,
    fontWeight: 500,
  },
  error: {
    marginTop: 12,
    padding: 8,
    background: 'rgba(239,68,68,0.15)',
    borderRadius: 8,
    color: '#fca5a5',
    fontSize: 12,
  },
  sampleSection: {
    textAlign: 'center',
    marginTop: 16,
  },
  sampleBtn: {
    padding: '12px 24px',
    background: 'rgba(139,92,246,0.2)',
    color: '#c4b5fd',
    border: '1px solid rgba(139,92,246,0.3)',
    borderRadius: 12,
    cursor: 'pointer',
    fontSize: 14,
  },
};
