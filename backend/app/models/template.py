from sqlalchemy import Column, Integer, String, Text, DateTime, Float
from sqlalchemy.sql import func
from ..database import Base

class Template(Base):
    __tablename__ = "templates"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    description = Column(Text, nullable=True)
    canvas_width = Column(Integer, default=800)
    canvas_height = Column(Integer, default=1100)
    background_color = Column(String(20), default="#FFFFFF")
    background_image = Column(String(500), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

class CanvasElement(Base):
    __tablename__ = "canvas_elements"
    
    id = Column(Integer, primary_key=True, index=True)
    template_id = Column(Integer, nullable=False)
    element_type = Column(String(20), nullable=False)  # text, shape, image, drawing, line
    keyword = Column(String(50), nullable=True)  # name, skills, experience, etc.
    
    # Position
    position_x = Column(Integer, nullable=False, default=0)
    position_y = Column(Integer, nullable=False, default=0)
    width = Column(Integer, nullable=True)
    height = Column(Integer, nullable=True)
    rotation = Column(Integer, default=0)
    z_index = Column(Integer, default=0)
    
    # Content
    content = Column(Text, nullable=True)
    
    # Styling
    font_family = Column(String(100), nullable=True)
    font_size = Column(Integer, nullable=True)
    font_weight = Column(String(50), nullable=True)
    font_color = Column(String(20), nullable=True)
    background_color = Column(String(20), nullable=True)
    border_color = Column(String(20), nullable=True)
    border_width = Column(Integer, default=0)
    border_radius = Column(Integer, default=0)
    opacity = Column(Float, default=1.0)
    
    # Shape specific
    shape_type = Column(String(20), nullable=True)
    
    # Drawing specific
    drawing_data = Column(Text, nullable=True)  # JSON string
    
    # Image specific
    image_url = Column(String(500), nullable=True)
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())