// import React, { useState, useEffect } from 'react';
// import useCanvasStore from '../../store/useCanvasStore';

// function PropertiesPanel() {
//     const { selectedElementId, getElementById, updateElement } = useCanvasStore();
//     const [element, setElement] = useState(null);
    
//     useEffect(() => {
//         if (selectedElementId) {
//             const el = getElementById(selectedElementId);
//             setElement(el);
//         } else {
//             setElement(null);
//         }
//     }, [selectedElementId, getElementById]);
    
//     const handleChange = (field, value) => {
//         if (element) {
//             const updates = { [field]: value };
//             updateElement(element.id, updates);
//             setElement({ ...element, ...updates });
//         }
//     };
    
//     if (!element) {
//         return (
//             <div className="builder-sidebar-right">
//                 <div className="sidebar-header">
//                     <h2>Properties</h2>
//                     <p>Select an element to edit</p>
//                 </div>
//                 <div style={{ padding: '20px', textAlign: 'center', color: 'var(--text-light)' }}>
//                     No element selected
//                 </div>
//             </div>
//         );
//     }
    
//     return (
//         <div className="builder-sidebar-right">
//             <div className="sidebar-header">
//                 <h2>Properties</h2>
//                 <p>Edit selected element</p>
//             </div>
            
//             <div className="properties-section">
//                 <h3>Position & Size</h3>
                
//                 <div className="property-group">
//                     <label className="property-label">X Position</label>
//                     <input
//                         type="number"
//                         className="property-input"
//                         value={element.x || 0}
//                         onChange={(e) => handleChange('x', parseInt(e.target.value))}
//                     />
//                 </div>
                
//                 <div className="property-group">
//                     <label className="property-label">Y Position</label>
//                     <input
//                         type="number"
//                         className="property-input"
//                         value={element.y || 0}
//                         onChange={(e) => handleChange('y', parseInt(e.target.value))}
//                     />
//                 </div>
                
//                 <div className="property-group">
//                     <label className="property-label">Width</label>
//                     <input
//                         type="number"
//                         className="property-input"
//                         value={element.width || 100}
//                         onChange={(e) => handleChange('width', parseInt(e.target.value))}
//                     />
//                 </div>
                
//                 <div className="property-group">
//                     <label className="property-label">Height</label>
//                     <input
//                         type="number"
//                         className="property-input"
//                         value={element.height || 100}
//                         onChange={(e) => handleChange('height', parseInt(e.target.value))}
//                     />
//                 </div>
//             </div>
            
//             {element.type === 'text' && (
//                 <div className="properties-section">
//                     <h3>Text Properties</h3>
                    
//                     <div className="property-group">
//                         <label className="property-label">Keyword (for auto-mapping)</label>
//                         <select
//                             className="property-select"
//                             value={element.keyword || ''}
//                             onChange={(e) => handleChange('keyword', e.target.value)}
//                         >
//                             <option value="">None (Static Text)</option>
//                             <option value="name">Name</option>
//                             <option value="title">Title</option>
//                             <option value="skills">Skills</option>
//                             <option value="experience">Experience</option>
//                             <option value="education">Education</option>
//                             <option value="summary">Summary</option>
//                             <option value="contact">Contact</option>
//                         </select>
//                     </div>
                    
//                     <div className="property-group">
//                         <label className="property-label">Font Family</label>
//                         <select
//                             className="property-select"
//                             value={element.fontFamily || 'Arial'}
//                             onChange={(e) => handleChange('fontFamily', e.target.value)}
//                         >
//                             <option value="Arial">Arial</option>
//                             <option value="Helvetica">Helvetica</option>
//                             <option value="Times New Roman">Times New Roman</option>
//                             <option value="Georgia">Georgia</option>
//                             <option value="Courier New">Courier New</option>
//                         </select>
//                     </div>
                    
//                     <div className="property-group">
//                         <label className="property-label">Font Size</label>
//                         <input
//                             type="number"
//                             className="property-input"
//                             value={element.fontSize || 14}
//                             onChange={(e) => handleChange('fontSize', parseInt(e.target.value))}
//                         />
//                     </div>
                    
//                     <div className="property-group">
//                         <label className="property-label">Font Weight</label>
//                         <select
//                             className="property-select"
//                             value={element.fontWeight || 'normal'}
//                             onChange={(e) => handleChange('fontWeight', e.target.value)}
//                         >
//                             <option value="normal">Normal</option>
//                             <option value="bold">Bold</option>
//                             <option value="600">Semi-bold</option>
//                         </select>
//                     </div>
                    
//                     <div className="property-group">
//                         <label className="property-label">Text Color</label>
//                         <div className="color-preview">
//                             <div
//                                 className="color-box"
//                                 style={{ backgroundColor: element.fontColor || '#000000' }}
//                                 onClick={() => {
//                                     const color = prompt('Enter color code (hex):', element.fontColor || '#000000');
//                                     if (color) handleChange('fontColor', color);
//                                 }}
//                             />
//                             <input
//                                 type="text"
//                                 className="property-input"
//                                 value={element.fontColor || '#000000'}
//                                 onChange={(e) => handleChange('fontColor', e.target.value)}
//                             />
//                         </div>
//                     </div>
//                 </div>
//             )}
            
//             {element.type === 'shape' && (
//                 <div className="properties-section">
//                     <h3>Shape Properties</h3>
                    
//                     <div className="property-group">
//                         <label className="property-label">Fill Color</label>
//                         <div className="color-preview">
//                             <div
//                                 className="color-box"
//                                 style={{ backgroundColor: element.fillColor || '#cccccc' }}
//                                 onClick={() => {
//                                     const color = prompt('Enter color code:', element.fillColor || '#cccccc');
//                                     if (color) handleChange('fillColor', color);
//                                 }}
//                             />
//                         </div>
//                     </div>
                    
//                     <div className="property-group">
//                         <label className="property-label">Border Color</label>
//                         <div className="color-preview">
//                             <div
//                                 className="color-box"
//                                 style={{ backgroundColor: element.strokeColor || '#000000' }}
//                                 onClick={() => {
//                                     const color = prompt('Enter color code:', element.strokeColor || '#000000');
//                                     if (color) handleChange('strokeColor', color);
//                                 }}
//                             />
//                         </div>
//                     </div>
                    
//                     <div className="property-group">
//                         <label className="property-label">Border Width</label>
//                         <input
//                             type="number"
//                             className="property-input"
//                             value={element.strokeWidth || 1}
//                             onChange={(e) => handleChange('strokeWidth', parseInt(e.target.value))}
//                         />
//                     </div>
//                 </div>
//             )}
            
//             <div className="properties-section">
//                 <h3>Background</h3>
                
//                 <div className="property-group">
//                     <label className="property-label">Background Color</label>
//                     <div className="color-preview">
//                         <div
//                             className="color-box"
//                             style={{ backgroundColor: element.backgroundColor || 'transparent' }}
//                             onClick={() => {
//                                 const color = prompt('Enter color code:', element.backgroundColor || '#ffffff');
//                                 if (color) handleChange('backgroundColor', color);
//                             }}
//                         />
//                     </div>
//                 </div>
                
//                 <div className="property-group">
//                     <label className="property-label">Opacity</label>
//                     <input
//                         type="range"
//                         className="slider"
//                         min="0"
//                         max="1"
//                         step="0.1"
//                         value={element.opacity || 1}
//                         onChange={(e) => handleChange('opacity', parseFloat(e.target.value))}
//                     />
//                 </div>
//             </div>
//         </div>
//     );
// }

// export default PropertiesPanel;