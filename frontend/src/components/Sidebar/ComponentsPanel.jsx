// import React from 'react';
// import { useDrag } from 'react-dnd';
// import useCanvasStore from '../../store/useCanvasStore';

// const COMPONENTS = [
//     { type: 'text', name: 'Text Box', icon: '📝', keyword: null, defaultContent: 'Double click to edit', width: 200, height: 40 },
//     { type: 'text', name: 'Name Field', icon: '👤', keyword: 'name', defaultContent: 'Your Name', width: 300, height: 50 },
//     { type: 'text', name: 'Title Field', icon: '💼', keyword: 'title', defaultContent: 'Professional Title', width: 300, height: 40 },
//     { type: 'text', name: 'Skills', icon: '⚡', keyword: 'skills', defaultContent: '• Skill 1\n• Skill 2\n• Skill 3', width: 250, height: 150 },
//     { type: 'text', name: 'Experience', icon: '📋', keyword: 'experience', defaultContent: 'Job Title at Company\n2020 - Present\n• Achievement 1\n• Achievement 2', width: 400, height: 200 },
//     { type: 'text', name: 'Education', icon: '🎓', keyword: 'education', defaultContent: 'Degree Name\nUniversity Name\n2016 - 2020', width: 300, height: 150 },
//     { type: 'shape', name: 'Rectangle', icon: '⬛', shapeType: 'rectangle', width: 100, height: 100 },
//     { type: 'shape', name: 'Circle', icon: '⚪', shapeType: 'circle', width: 100, height: 100 },
//     { type: 'line', name: 'Line', icon: '➖', width: 200, height: 2 },
//     { type: 'image', name: 'Image', icon: '🖼️', width: 150, height: 150 },
// ];

// function DraggableComponent({ component }) {
//     const [{ isDragging }, drag] = useDrag(() => ({
//         type: 'COMPONENT',
//         item: { ...component },
//         collect: (monitor) => ({
//             isDragging: !!monitor.isDragging(),
//         }),
//     }));
    
//     return (
//         <div
//             ref={drag}
//             className="component-card"
//             style={{ opacity: isDragging ? 0.5 : 1 }}
//         >
//             <div className="component-icon">{component.icon}</div>
//             <div className="component-name">{component.name}</div>
//             {component.keyword && (
//                 <div className="component-badge">{component.keyword}</div>
//             )}
//         </div>
//     );
// }

// function ComponentsPanel() {
//     return (
//         <div className="builder-sidebar-left">
//             <div className="sidebar-header">
//                 <h2>Components Library</h2>
//                 <p>Drag & drop to canvas</p>
//             </div>
            
//             <div className="components-section">
//                 <div className="section-title">TEXT COMPONENTS</div>
//                 <div className="components-grid">
//                     {COMPONENTS.filter(c => c.type === 'text').map((comp, idx) => (
//                         <DraggableComponent key={idx} component={comp} />
//                     ))}
//                 </div>
//             </div>
            
//             <div className="components-section">
//                 <div className="section-title">SHAPES & ELEMENTS</div>
//                 <div className="components-grid">
//                     {COMPONENTS.filter(c => c.type !== 'text').map((comp, idx) => (
//                         <DraggableComponent key={idx} component={comp} />
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );
// }

// export default ComponentsPanel;