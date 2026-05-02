// import React, { useRef, useState, useEffect } from 'react';
// import { useDrop } from 'react-dnd';
// import useCanvasStore from '../../store/useCanvasStore';
// import CanvasElement from './CanvasElement';

// function CanvasArea() {
//     const canvasRef = useRef(null);
//     const { elements, addElement, canvasSize, background, clearSelection } = useCanvasStore();
//     const [zoom, setZoom] = useState(1);
    
//     // Handle drop from sidebar
//     const [{ isOver }, drop] = useDrop(() => ({
//         accept: 'COMPONENT',
//         drop: (item, monitor) => {
//             const offset = monitor.getClientOffset();
//             const canvasRect = canvasRef.current?.getBoundingClientRect();
            
//             if (canvasRect && offset) {
//                 const x = offset.x - canvasRect.left;
//                 const y = offset.y - canvasRect.top;
                
//                 const newElement = {
//                     id: Date.now().toString(),
//                     type: item.type,
//                     x: Math.max(0, x - (item.width || 50) / 2),
//                     y: Math.max(0, y - (item.height || 50) / 2),
//                     width: item.width || 200,
//                     height: item.height || 50,
//                     rotation: 0,
//                     zIndex: elements.length,
//                     content: item.defaultContent || '',
//                     keyword: item.keyword || null,
//                     fontFamily: 'Arial',
//                     fontSize: 14,
//                     fontWeight: 'normal',
//                     fontColor: '#000000',
//                     backgroundColor: 'transparent',
//                     borderColor: '#cccccc',
//                     borderWidth: 0,
//                     borderRadius: 0,
//                     opacity: 1,
//                     shapeType: item.shapeType || null,
//                     fillColor: '#cccccc',
//                     strokeColor: '#000000',
//                     strokeWidth: 1,
//                 };
                
//                 addElement(newElement);
//             }
//         },
//         collect: (monitor) => ({
//             isOver: !!monitor.isOver(),
//         }),
//     }));
    
//     const handleCanvasClick = (e) => {
//         if (e.target === canvasRef.current || e.target.classList.contains('resume-canvas')) {
//             clearSelection();
//         }
//     };
    
//     return (
//         <div className="builder-canvas">
//             <div
//                 ref={drop}
//                 className="resume-canvas"
//                 style={{
//                     width: canvasSize.width * zoom,
//                     height: canvasSize.height * zoom,
//                     backgroundColor: background.color,
//                     position: 'relative',
//                     transform: `scale(${zoom})`,
//                     transformOrigin: 'top left',
//                 }}
//                 onClick={handleCanvasClick}
//             >
//                 <div ref={canvasRef} style={{ position: 'relative', width: '100%', height: '100%' }}>
//                     {elements.map((element) => (
//                         <CanvasElement
//                             key={element.id}
//                             element={element}
//                             zoom={zoom}
//                         />
//                     ))}
//                 </div>
//             </div>
//         </div>
//     );
// }

// export default CanvasArea;

