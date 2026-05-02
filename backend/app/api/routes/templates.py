# backend/app/api/routes/templates.py
from fastapi import APIRouter, UploadFile, File, HTTPException, Depends
from sqlalchemy.orm import Session
from sqlalchemy import text
from app.database import get_db
from app.services.pdf_extractor import extract_design_from_pdf
import uuid
import json
import traceback

router = APIRouter(prefix="/api/templates", tags=["templates"])

@router.post("/upload")
async def upload_template(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Upload PDF and extract design with AI-powered placeholders"""
    
    print(f"\n📄 Received file: {file.filename}")
    
    if not file.filename.lower().endswith(('.pdf', '.png', '.jpg', '.jpeg')):
        raise HTTPException(400, "Only PDF or image files allowed")
    
    contents = await file.read()
    
    if len(contents) > 20 * 1024 * 1024:
        raise HTTPException(400, "File too large (max 20MB)")
    
    try:
        # Extract design with AI placeholder detection
        extracted = extract_design_from_pdf(contents)
        
        template_id = str(uuid.uuid4())
        template_name = file.filename.replace('.pdf', '').replace('.png', '').replace('.jpg', '').replace('.jpeg', '')
        
        # Save to database
        query = text("""
            INSERT INTO templates (
                id, name, elements, placeholders, canvas_width, canvas_height,
                background_color, layout_type, created_at, updated_at
            ) VALUES (
                :id, :name, :elements, :placeholders, :width, :height,
                :bg_color, :layout_type, NOW(), NOW()
            )
        """)
        
        db.execute(query, {
            "id": template_id,
            "name": template_name,
            "elements": json.dumps(extracted["elements"]),
            "placeholders": json.dumps(extracted["placeholders"]),
            "width": extracted["canvasSize"]["width"],
            "height": extracted["canvasSize"]["height"],
            "bg_color": extracted["background"]["color"],
            "layout_type": "extracted"
        })
        db.commit()
        
        print(f"✅ Template saved with ID: {template_id}")
        print(f"📋 Placeholders: {extracted['placeholders']}")
        
        return {
            "id": template_id,
            "name": template_name,
            "elements": extracted["elements"],
            "canvasSize": extracted["canvasSize"],
            "background": extracted["background"],
            "placeholders": extracted["placeholders"],
            "message": extracted["message"]
        }
        
    except Exception as e:
        db.rollback()
        print(f"❌ Error: {str(e)}")
        print(traceback.format_exc())
        raise HTTPException(500, f"Extraction failed: {str(e)}")


@router.get("/")
async def get_templates(db: Session = Depends(get_db)):
    """Get all saved templates"""
    try:
        query = text("""
            SELECT id, name, thumbnail, placeholders,
                   JSON_LENGTH(elements) as element_count,
                   canvas_width, canvas_height, background_color,
                   created_at
            FROM templates
            ORDER BY created_at DESC
        """)
        result = db.execute(query)
        templates = []
        for row in result:
            templates.append({
                "id": row[0],
                "name": row[1],
                "thumbnail": row[2],
                "placeholders": json.loads(row[3]) if row[3] else [],
                "elementCount": row[4],
                "canvasSize": {"width": row[5], "height": row[6]},
                "background": {"color": row[7], "image": None},
                "created_at": row[8].isoformat() if row[8] else None
            })
        return templates
    except Exception as e:
        print(f"Error: {e}")
        return []


@router.get("/{template_id}")
async def get_template(template_id: str, db: Session = Depends(get_db)):
    """Get single template by ID"""
    try:
        query = text("""
            SELECT id, name, elements, placeholders, canvas_width, canvas_height,
                   background_color, background_image, created_at
            FROM templates
            WHERE id = :id
        """)
        result = db.execute(query, {"id": template_id}).first()
        
        if not result:
            raise HTTPException(404, "Template not found")
        
        return {
            "id": result[0],
            "name": result[1],
            "elements": json.loads(result[2]) if result[2] else [],
            "placeholders": json.loads(result[3]) if result[3] else [],
            "canvasSize": {"width": result[4], "height": result[5]},
            "background": {"color": result[6], "image": None},
            "created_at": result[8].isoformat() if result[8] else None
        }
    except HTTPException:
        raise
    except Exception as e:
        print(f"Error: {e}")
        raise HTTPException(500, f"Failed to get template: {str(e)}")