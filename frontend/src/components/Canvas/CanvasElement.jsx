import React, { useState, useRef, useEffect } from 'react';
import useCanvasStore from '../../store/useCanvasStore';

function CanvasElement({ element, zoom }) {
    const { selectedElementId, selectElement, updateElement, deleteElement } = useCanvasStore();
    const [isEditing, setIsEditing] = useState(false);
    const [editContent, setEditContent] = useState(element.content);
    const inputRef = useRef(null);
    
    const isSelected = selectedElementId === element.id;
    
    const elementStyles = {
        position: 'absolute',
        left: element.x * zoom,
        top: element.y * zoom,
        width: element.width * zoom,
        height: element.height * zoom,
        transform: `rotate(${element.rotation || 0}deg)`,
        zIndex: element.zIndex || 0,
        opacity: element.opacity || 1,
        backgroundColor: element.backgroundColor || 'transparent',
        border: element.borderWidth ? `${element.borderWidth}px solid ${element.borderColor || '#ccc'}` : 'none',
        borderRadius: element.borderRadius || 0,
        cursor: 'move',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflow: 'auto',
    };
    
    const textStyles = {
        fontFamily: element.fontFamily || 'Arial',
        fontSize: (element.fontSize || 14) * zoom,
        fontWeight: element.fontWeight || 'normal',
        color: element.fontColor || '#000000',
        textAlign: 'center',
        width: '100%',
        padding: '8px',
        wordBreak: 'break-word',
    };
    
    const shapeStyles = {
        ...elementStyles,
        backgroundColor: element.fillColor || '#cccccc',
        border: `${element.strokeWidth || 1}px solid ${element.strokeColor || '#000000'}`,
    };
    
    const handleMouseDown = (e) => {
        e.stopPropagation();
        selectElement(element.id);
        
        const startX = e.clientX;
        const startY = e.clientY;
        const startElementX = element.x;
        const startElementY = element.y;
        
        const onMouseMove = (moveEvent) => {
            const dx = (moveEvent.clientX - startX) / zoom;
            const dy = (moveEvent.clientY - startY) / zoom;
            updateElement(element.id, {
                x: startElementX + dx,
                y: startElementY + dy,
            });
        };
        
        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };
        
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };
    
    const handleDoubleClick = (e) => {
        e.stopPropagation();
        if (element.type === 'text') {
            setIsEditing(true);
        }
    };
    
    const handleResize = (direction, e) => {
        e.stopPropagation();
        const startX = e.clientX;
        const startY = e.clientY;
        const startWidth = element.width;
        const startHeight = element.height;
        
        const onMouseMove = (moveEvent) => {
            const dx = (moveEvent.clientX - startX) / zoom;
            const dy = (moveEvent.clientY - startY) / zoom;
            
            let newWidth = startWidth;
            let newHeight = startHeight;
            let newX = element.x;
            let newY = element.y;
            
            switch (direction) {
                case 'se':
                    newWidth = Math.max(20, startWidth + dx);
                    newHeight = Math.max(20, startHeight + dy);
                    break;
                case 'ne':
                    newWidth = Math.max(20, startWidth + dx);
                    newHeight = Math.max(20, startHeight - dy);
                    newY = element.y + (startHeight - newHeight);
                    break;
                case 'sw':
                    newWidth = Math.max(20, startWidth - dx);
                    newHeight = Math.max(20, startHeight + dy);
                    newX = element.x + (startWidth - newWidth);
                    break;
                case 'nw':
                    newWidth = Math.max(20, startWidth - dx);
                    newHeight = Math.max(20, startHeight - dy);
                    newX = element.x + (startWidth - newWidth);
                    newY = element.y + (startHeight - newHeight);
                    break;
                default:
                    break;
            }
            
            updateElement(element.id, {
                width: newWidth,
                height: newHeight,
                x: newX,
                y: newY,
            });
        };
        
        const onMouseUp = () => {
            document.removeEventListener('mousemove', onMouseMove);
            document.removeEventListener('mouseup', onMouseUp);
        };
        
        document.addEventListener('mousemove', onMouseMove);
        document.addEventListener('mouseup', onMouseUp);
    };
    
    const handleDelete = (e) => {
        e.stopPropagation();
        deleteElement(element.id);
    };
    
    const handleDuplicate = (e) => {
        e.stopPropagation();
        // TODO: Implement duplicate
    };
    
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            setIsEditing(false);
            updateElement(element.id, { content: editContent });
        }
    };
    
    useEffect(() => {
        if (isEditing && inputRef.current) {
            inputRef.current.focus();
        }
    }, [isEditing]);
    
    // Render based on element type
    const renderContent = () => {
        if (element.type === 'shape') {
            const shapeStyle = {
                width: '100%',
                height: '100%',
                backgroundColor: element.fillColor || '#cccccc',
                borderRadius: element.shapeType === 'circle' ? '50%' : '0',
                border: `${element.strokeWidth || 1}px solid ${element.strokeColor || '#000000'}`,
            };
            
            return <div style={shapeStyle} />;
        }
        
        if (element.type === 'line') {
            return (
                <div style={{
                    width: '100%',
                    height: '2px',
                    backgroundColor: element.strokeColor || '#000000',
                    margin: 'auto',
                }} />
            );
        }
        
        // Text element
        if (isEditing) {
            return (
                <textarea
                    ref={inputRef}
                    style={{
                        ...textStyles,
                        background: 'white',
                        border: '1px solid #2563eb',
                        outline: 'none',
                        resize: 'both',
                        overflow: 'auto',
                    }}
                    value={editContent}
                    onChange={(e) => setEditContent(e.target.value)}
                    onBlur={() => {
                        setIsEditing(false);
                        updateElement(element.id, { content: editContent });
                    }}
                    onKeyDown={handleKeyDown}
                />
            );
        }
        
        return (
            <div style={textStyles}>
                {element.content || 'Double click to edit'}
            </div>
        );
    };
    
    return (
        <div
            style={element.type === 'shape' ? shapeStyles : elementStyles}
            className={`canvas-element ${isSelected ? 'selected' : ''}`}
            onMouseDown={handleMouseDown}
            onDoubleClick={handleDoubleClick}
        >
            {renderContent()}
            
            {isSelected && (
                <>
                    <div className="element-controls">
                        <button className="control-btn duplicate" onClick={handleDuplicate}>
                            📋
                        </button>
                        <button className="control-btn delete" onClick={handleDelete}>
                            🗑️
                        </button>
                    </div>
                    
                    <div className="resize-handle se" onMouseDown={(e) => handleResize('se', e)} />
                    <div className="resize-handle ne" onMouseDown={(e) => handleResize('ne', e)} />
                    <div className="resize-handle sw" onMouseDown={(e) => handleResize('sw', e)} />
                    <div className="resize-handle nw" onMouseDown={(e) => handleResize('nw', e)} />
                </>
            )}
        </div>
    );
}

export default CanvasElement;